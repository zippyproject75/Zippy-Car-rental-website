import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { getDatabase } from "../auth/database.js";
import { getCurrentUser, type AuthenticatedUser } from "../auth/session.js";
import {
  isStorageConfigured,
  isSupportedImage,
  safePublicImageUrl,
  storageBucketName,
  supabaseStorage,
  uploadImageToBucket,
} from "../lib/storage.js";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const LOCAL_VEHICLE_FALLBACK_IMAGES: Record<string, string> = {
  fronx: "/images/cars/fronx.jpeg",
  brezza: "/images/cars/brezza.jpeg",
  baleno: "/images/cars/baleno.png",
  "ertiga-1": "/images/cars/ertiga.jpeg",
  xl6: "/images/cars/XL6_front_view.png",
};

export function isValidCustomerPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (!/^\+?[0-9\s()-]{10,30}$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) {
    if (trimmed.startsWith("+91")) {
      const local = digits.slice(2);
      return /^[6-9]\d{9}$/.test(local);
    }
    return digits.length >= 10 && digits.length <= 15 && !/^0+$/.test(digits);
  }
  if (digits.length === 10) {
    return /^[6-9]\d{9}$/.test(digits);
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return /^[6-9]\d{9}$/.test(digits.slice(2));
  }
  return false;
}

const accountPatchSchema = z
  .object({
    displayName: z.string().trim().min(1, "Full name is required.").max(100).optional(),
    phone: z
      .union([
        z.literal(""),
        z
          .string()
          .trim()
          .max(30)
          .refine(isValidCustomerPhone, "Enter a valid 10-digit Indian or international mobile number."),
      ])
      .optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "Provide at least one profile field to update.",
  });

const uuidParamSchema = z.object({
  id: z.string().uuid(),
});

async function requireCustomer(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<AuthenticatedUser | null> {
  const user = await getCurrentUser(request, reply);
  if (reply.sent) return null;
  if (!user) {
    reply.code(401).send({ error: "Authentication required." });
    return null;
  }
  if (user.role !== "CUSTOMER") {
    reply.code(403).send({ error: "Forbidden." });
    return null;
  }
  return user;
}

export type BookingBucket = "upcoming" | "ongoing" | "completed" | "cancelled";

export function classifyBookingBucket(
  status: string,
  pickupAtIso: string | null,
  returnAtIso: string | null,
  now: Date = new Date(),
): BookingBucket {
  if (status === "CANCELLED") return "cancelled";
  if (status === "COMPLETED") return "completed";
  if (status === "CONFIRMED" && pickupAtIso && returnAtIso) {
    const pickupMs = Date.parse(pickupAtIso);
    const returnMs = Date.parse(returnAtIso);
    const nowMs = now.getTime();
    if (!Number.isNaN(pickupMs) && !Number.isNaN(returnMs) && pickupMs <= nowMs && nowMs <= returnMs) {
      return "ongoing";
    }
  }
  return "upcoming";
}

function serializeBookingRow(row: Record<string, unknown>, fallbackName: string | null) {
  const id = String(row.id);
  const pickupAt = row.pickupAt ? new Date(String(row.pickupAt)).toISOString() : null;
  const returnAt = row.returnAt ? new Date(String(row.returnAt)).toISOString() : null;
  let durationMinutes: number | null = null;
  if (pickupAt && returnAt) {
    const diff = Math.round((Date.parse(returnAt) - Date.parse(pickupAt)) / 60000);
    if (Number.isFinite(diff) && diff > 0) durationMinutes = diff;
  }

  const vehicleSlug = typeof row.vehicleSlug === "string" ? row.vehicleSlug : null;
  const storageImage = safePublicImageUrl(
    typeof row.vehiclePhotoPath === "string" ? row.vehiclePhotoPath : null,
  );
  const vehicleImage =
    storageImage ?? (vehicleSlug ? (LOCAL_VEHICLE_FALLBACK_IMAGES[vehicleSlug] ?? null) : null);

  const rawPrice =
    row.priceSnapshot && typeof row.priceSnapshot === "object"
      ? (row.priceSnapshot as Record<string, unknown>)
      : {};
  const amountInr =
    rawPrice.amountInr !== null && rawPrice.amountInr !== undefined && Number.isFinite(Number(rawPrice.amountInr))
      ? Number(rawPrice.amountInr)
      : null;
  const includedKm =
    rawPrice.includedKm !== null && rawPrice.includedKm !== undefined && Number.isFinite(Number(rawPrice.includedKm))
      ? Number(rawPrice.includedKm)
      : null;
  const extraKmChargeInr =
    rawPrice.extraKmChargeInr !== null &&
    rawPrice.extraKmChargeInr !== undefined &&
    Number.isFinite(Number(rawPrice.extraKmChargeInr))
      ? Number(rawPrice.extraKmChargeInr)
      : null;

  const status = String(row.status);
  const bucket = classifyBookingBucket(status, pickupAt, returnAt);

  return {
    id,
    reference: `ZPY-${id.slice(0, 8).toUpperCase()}`,
    vehicleSlug,
    vehicleName: (row.vehicleName as string | null) ?? null,
    vehicleMake: (row.vehicleMake as string | null) ?? null,
    vehicleModel: (row.vehicleModel as string | null) ?? null,
    vehicleCategory: (row.vehicleCategory as string | null) ?? null,
    vehicleImage,
    packageCode: (row.packageCode as string | null) ?? null,
    pickupLocation: (row.pickupLocation as string | null) ?? null,
    pickupLocality: (row.pickupLocality as string | null) ?? null,
    pickupAddress: (row.pickupAddress as string | null) ?? null,
    pickupAt,
    returnAt,
    durationMinutes,
    customerName: (row.customerName as string | null) || fallbackName || null,
    customerNote: typeof row.customerNote === "string" ? row.customerNote : "",
    status,
    bucket,
    priceSnapshot: {
      packageCode: typeof rawPrice.packageCode === "string" ? rawPrice.packageCode : null,
      pricingStatus: typeof rawPrice.pricingStatus === "string" ? rawPrice.pricingStatus : null,
      amountInr,
      includedKm,
      extraKmChargeInr,
    },
    createdAt: new Date(String(row.createdAt)).toISOString(),
    updatedAt: new Date(String(row.updatedAt)).toISOString(),
  };
}

const BOOKING_SELECT_COLUMNS = `
  e.id,
  v.slug AS "vehicleSlug",
  COALESCE(v.display_name, e.vehicle_name_snapshot) AS "vehicleName",
  v.make AS "vehicleMake",
  v.model AS "vehicleModel",
  v.body_type AS "vehicleCategory",
  photo.storage_path AS "vehiclePhotoPath",
  e.package_code AS "packageCode",
  COALESCE(pl.name_en, e.pickup_location_snapshot) AS "pickupLocation",
  pl.locality AS "pickupLocality",
  pl.address AS "pickupAddress",
  e.pickup_at AS "pickupAt",
  e.return_at AS "returnAt",
  e.customer_name AS "customerName",
  e.customer_note AS "customerNote",
  e.status,
  e.price_snapshot AS "priceSnapshot",
  e.created_at AS "createdAt",
  e.updated_at AS "updatedAt"
`;

export function registerAccountRoutes(app: FastifyInstance) {
  app.get("/api/account/profile", async (request, reply) => {
    const user = await requireCustomer(request, reply);
    if (!user) return;
    return reply.send({ user });
  });

  app.patch("/api/account", async (request, reply) => {
    const user = await requireCustomer(request, reply);
    if (!user) return;

    const parsed = accountPatchSchema.safeParse(request.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Please check the submitted information.";
      return reply.code(400).send({ error: firstIssue });
    }
    const body = parsed.data;

    const nextDisplayName = body.displayName ?? user.displayName ?? "";
    const nextPhone = body.phone !== undefined ? (body.phone || null) : user.phone;

    const [profile] = await getDatabase()`
      INSERT INTO customer_profiles (user_id, display_name, phone)
      VALUES (${user.id}, ${nextDisplayName}, ${nextPhone})
      ON CONFLICT (user_id) DO UPDATE SET
        display_name = CASE WHEN ${body.displayName !== undefined} THEN ${body.displayName ?? ""} ELSE customer_profiles.display_name END,
        phone = CASE WHEN ${body.phone !== undefined} THEN ${body.phone || null} ELSE customer_profiles.phone END,
        updated_at = now()
      RETURNING display_name AS "displayName", phone,
        (to_jsonb(customer_profiles) ->> 'avatar_path') AS "avatarPath",
        created_at AS "createdAt"
    `;
    if (!profile) return reply.code(404).send({ error: "Customer profile was not found." });

    const supabaseUrl = process.env.SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    if (supabaseUrl && secretKey) {
      try {
        const supabase = createClient(supabaseUrl, secretKey, {
          auth: { autoRefreshToken: false, persistSession: false },
        });
        await supabase.auth.admin.updateUserById(user.id, {
          user_metadata: {
            display_name: profile.displayName,
            phone: profile.phone ?? "",
          },
        });
      } catch (err) {
        request.log.warn({ err }, "Could not sync customer profile metadata to Supabase Auth.");
      }
    }

    return reply.send({
      user: {
        ...user,
        displayName: profile.displayName,
        phone: profile.phone,
        avatarUrl: safePublicImageUrl(profile.avatarPath ?? null),
        createdAt: profile.createdAt ? new Date(profile.createdAt).toISOString() : user.createdAt,
      },
    });
  });

  app.post("/api/account/avatar", async (request, reply) => {
    const user = await requireCustomer(request, reply);
    if (!user) return;

    if (!isStorageConfigured()) {
      return reply.code(503).send({
        error: "Profile picture upload requires Supabase Storage configuration.",
      });
    }

    const file = await request.file();
    if (!file) {
      return reply.code(400).send({ error: "Select an image file to upload." });
    }

    const image = await file.toBuffer();
    if (image.byteLength > MAX_AVATAR_BYTES) {
      return reply.code(413).send({ error: "Profile picture must be 2 MB or smaller." });
    }
    if (!isSupportedImage(file.mimetype, image)) {
      return reply.code(415).send({ error: "Only valid PNG, JPEG, and WebP images are supported." });
    }

    const extension = file.mimetype === "image/jpeg" ? "jpg" : file.mimetype.slice("image/".length);
    const storagePath = `avatars/${user.id}/${crypto.randomUUID()}.${extension}`;
    const bucket = storageBucketName();

    const [existing] = await getDatabase()`
      SELECT avatar_path AS "avatarPath" FROM customer_profiles WHERE user_id = ${user.id}
    `;

    const { storage, uploadError } = await uploadImageToBucket(
      bucket,
      storagePath,
      image,
      file.mimetype,
    );
    if (uploadError) {
      throw new Error(`Profile picture upload failed: ${uploadError.message}`);
    }

    try {
      const [updated] = await getDatabase()`
        INSERT INTO customer_profiles (user_id, display_name, phone, avatar_path)
        VALUES (${user.id}, ${user.displayName ?? ""}, ${user.phone}, ${storagePath})
        ON CONFLICT (user_id) DO UPDATE SET
          avatar_path = EXCLUDED.avatar_path,
          updated_at = now()
        RETURNING avatar_path AS "avatarPath"
      `;

      const previousPath = existing?.avatarPath;
      if (previousPath && typeof previousPath === "string" && !previousPath.startsWith("/")) {
        await storage.remove([previousPath]).catch(() => undefined);
      }

      return reply.send({
        user: {
          ...user,
          avatarUrl: safePublicImageUrl(updated?.avatarPath ?? storagePath),
        },
      });
    } catch (error) {
      await storage.remove([storagePath]).catch(() => undefined);
      throw error;
    }
  });

  app.delete("/api/account/avatar", async (request, reply) => {
    const user = await requireCustomer(request, reply);
    if (!user) return;

    const [existing] = await getDatabase()`
      SELECT avatar_path AS "avatarPath" FROM customer_profiles WHERE user_id = ${user.id}
    `;

    await getDatabase()`
      UPDATE customer_profiles
      SET avatar_path = NULL, updated_at = now()
      WHERE user_id = ${user.id}
    `;

    const previousPath = existing?.avatarPath;
    if (
      previousPath &&
      typeof previousPath === "string" &&
      !previousPath.startsWith("/") &&
      isStorageConfigured()
    ) {
      await supabaseStorage()
        .from(storageBucketName())
        .remove([previousPath])
        .catch(() => undefined);
    }

    return reply.send({
      user: {
        ...user,
        avatarUrl: null,
      },
    });
  });

  app.get("/api/account/bookings", async (request, reply) => {
    const user = await requireCustomer(request, reply);
    if (!user) return;

    const rows = await getDatabase().unsafe(
      `
      SELECT ${BOOKING_SELECT_COLUMNS}
      FROM enquiries e
      LEFT JOIN vehicles v ON v.id = e.vehicle_id
      LEFT JOIN LATERAL (
        SELECT p.storage_path
        FROM vehicle_photos p
        WHERE p.vehicle_id = v.id
        ORDER BY p.is_primary DESC, p.display_order ASC, p.created_at ASC
        LIMIT 1
      ) photo ON true
      LEFT JOIN pickup_locations pl ON pl.id = e.pickup_location_id
      WHERE e.customer_id = $1
      ORDER BY e.created_at DESC
      `,
      [user.id],
    );

    const bookings = rows.map((row) => serializeBookingRow(row, user.displayName));
    const summary = {
      total: bookings.length,
      upcoming: bookings.filter((b) => b.bucket === "upcoming").length,
      ongoing: bookings.filter((b) => b.bucket === "ongoing").length,
      completed: bookings.filter((b) => b.bucket === "completed").length,
      cancelled: bookings.filter((b) => b.bucket === "cancelled").length,
    };

    return reply.send({ bookings, summary });
  });

  app.get("/api/account/bookings/:id", async (request, reply) => {
    const user = await requireCustomer(request, reply);
    if (!user) return;

    const parsed = uuidParamSchema.safeParse(request.params);
    if (!parsed.success) {
      return reply.code(400).send({ error: "Invalid booking reference." });
    }

    const rows = await getDatabase().unsafe(
      `
      SELECT ${BOOKING_SELECT_COLUMNS}
      FROM enquiries e
      LEFT JOIN vehicles v ON v.id = e.vehicle_id
      LEFT JOIN LATERAL (
        SELECT p.storage_path
        FROM vehicle_photos p
        WHERE p.vehicle_id = v.id
        ORDER BY p.is_primary DESC, p.display_order ASC, p.created_at ASC
        LIMIT 1
      ) photo ON true
      LEFT JOIN pickup_locations pl ON pl.id = e.pickup_location_id
      WHERE e.id = $1 AND e.customer_id = $2
      LIMIT 1
      `,
      [parsed.data.id, user.id],
    );

    const row = rows[0];
    if (!row) {
      return reply.code(404).send({ error: "Booking was not found." });
    }

    return reply.send({ booking: serializeBookingRow(row, user.displayName) });
  });
}
