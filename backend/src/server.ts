import Fastify, {
  type FastifyError,
  type FastifyInstance,
  type FastifyReply,
  type FastifyRequest,
} from "fastify";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getDatabase } from "./auth/database.js";
import { enforceRateLimits } from "./auth/http.js";
import { isTrustedFrontendOrigin, normalizeClientAddress } from "./auth/security.js";
import { getCurrentUser } from "./auth/session.js";
import { publicImageUrl } from "./lib/storage.js";
import { registerAccountRoutes } from "./routes/account.js";
import { registerAdminRoutes } from "./routes/admin.js";

const frontendOrigin = process.env.FRONTEND_ORIGIN ?? "http://localhost:3000";
const enquirySchema = z.object({
  vehicleSlug: z.string().trim().max(100).nullable(),
  packageCode: z.string().trim().max(100).nullable(),
  pickupLocationSlug: z.string().trim().max(100).nullable(),
  pickupAt: z.string().datetime(),
  returnAt: z.string().datetime(),
  customerName: z.string().trim().max(100).optional(),
  customerNote: z.string().trim().max(500).optional(),
}).strict();
const grievanceSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  contactPhone: z.string().trim().min(7).max(20),
  contactEmail: z.string().trim().email().max(254).optional().or(z.literal("")),
  bookingReference: z.string().trim().max(100).optional().or(z.literal("")),
  category: z.string().trim().min(2).max(80),
  subject: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(2000),
}).strict();
const feedbackSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  contactPhone: z.string().trim().max(20).optional().or(z.literal("")),
  vehicleSlug: z.string().trim().max(100).optional().or(z.literal("")),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(1200),
}).strict();
const towingSchema = z.object({
  serviceType: z.string().trim().min(2).max(100),
  vehicleDetails: z.string().trim().min(2).max(160),
  pickupLocation: z.string().trim().min(3).max(240),
  contactPhone: z.string().trim().min(7).max(20),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
}).strict();
const customerRegistrationSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  displayName: z.string().trim().min(1).max(100),
  phone: z.string().trim().max(30).optional(),
}).strict();

function requestMetadata(request: FastifyRequest) {
  return {
    clientAddress: normalizeClientAddress(request.ip),
    userAgent: request.headers["user-agent"]?.slice(0, 500) ?? null,
  };
}

function requiredBody<T extends z.ZodType>(
  request: FastifyRequest,
  reply: FastifyReply,
  schema: T,
): z.infer<T> | null {
  const parsed = schema.safeParse(request.body);
  if (!parsed.success) {
    reply.code(400).send({ error: "Please check the submitted information." });
    return null;
  }
  return parsed.data;
}

export function createServer(): FastifyInstance {
  const app = Fastify({
    logger: true,
    bodyLimit: 10 * 1024 * 1024,
    trustProxy: process.env.TRUST_PROXY === "true",
  });

  app.register(cors, {
    origin: frontendOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  });
  app.register(cookie);
  app.register(multipart, {
    limits: { fileSize: 8 * 1024 * 1024, files: 1, fields: 5 },
  });

  app.addHook("preHandler", async (request, reply) => {
    if (!["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) return;
    const origin = request.headers.origin;
    const fetchSite = request.headers["sec-fetch-site"];
    const forwardedProto = request.headers["x-forwarded-proto"];
    const protocol = Array.isArray(forwardedProto)
      ? forwardedProto[0]
      : (forwardedProto ?? request.protocol);
    if (!isTrustedFrontendOrigin(origin, fetchSite, protocol)) {
      reply.code(403).send({ error: "Request origin could not be verified." });
      return;
    }
  });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    request.log.error({ err: error }, "Backend request failed");
    const statusCode =
      error.code === "FST_REQ_FILE_TOO_LARGE" || error.code === "FST_FILES_LIMIT"
        ? 413
        : error.statusCode && error.statusCode >= 400 && error.statusCode < 500
          ? error.statusCode
          : 500;
    reply.code(statusCode).send({
      error:
        statusCode === 413
          ? "The upload exceeds the allowed size."
          : statusCode === 500
            ? "The service is temporarily unavailable."
            : error.message,
    });
  });

  app.get("/", async (_request, reply) => reply.send({ status: "ok", service: "zippy-backend" }));
  app.get("/healthz", async (_request, reply) => reply.send({ status: "ok" }));

  app.get("/api/auth/session", async (request, reply) => {
    return reply.send({ user: await getCurrentUser(request, reply) });
  });

  app.post("/api/auth/register", async (request, reply) => {
    const body = requiredBody(request, reply, customerRegistrationSchema);
    if (!body) return;

    const meta = requestMetadata(request);
    const limited = await enforceRateLimits(
      "customer-registration",
      "",
      meta.clientAddress,
      [],
    );
    if (!limited.allowed) {
      return reply
        .header("Retry-After", String(limited.retryAfterSeconds ?? 900))
        .code(429)
        .send({ error: "Too many account creation attempts. Please try again later." });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    if (!supabaseUrl || !secretKey) {
      throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are required for customer registration.");
    }

    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data, error } = await supabase.auth.admin.createUser({
      email: body.email,
      password: body.password,
      email_confirm: true,
      user_metadata: {
        display_name: body.displayName,
        phone: body.phone ?? "",
      },
    });

    if (error) {
      if (error.code === "email_exists" || error.code === "user_already_exists") {
        return reply.code(409).send({ error: "An account with this email already exists. Please sign in." });
      }
      request.log.warn({ code: error.code }, "Supabase rejected customer registration.");
      return reply.code(400).send({ error: "The account could not be created. Please check the details and try again." });
    }

    if (!data.user) {
      throw new Error("Supabase returned no user after customer registration.");
    }

    return reply.code(201).send({ created: true });
  });

  app.get("/api/public/catalog", async (_request, reply) => {
    const vehicles = await getDatabase()`
      SELECT v.id, v.slug, v.make, v.model, v.display_name AS "displayName",
        v.variant, v.unit_identifier AS "unitIdentifier", v.fuel_type AS "fuelType",
        v.transmission, v.seating_capacity AS "seatingCapacity", v.body_type AS "bodyType",
        v.description, v.is_available AS "isAvailable", v.is_featured AS "isFeatured",
        v.display_order AS "displayOrder",
        COALESCE((
          SELECT json_agg(json_build_object(
            'url', p.storage_path, 'altText', p.alt_text,
            'displayOrder', p.display_order, 'isPrimary', p.is_primary
          ) ORDER BY p.display_order, p.created_at)
          FROM vehicle_photos p WHERE p.vehicle_id = v.id
        ), '[]'::json) AS photos,
        COALESCE((
          SELECT json_agg(json_build_object(
            'packageCode', p.package_code, 'pricingStatus', p.pricing_status,
            'amountInr', p.amount_inr, 'includedKm', p.included_km,
            'extraKmChargeInr', p.extra_km_charge_inr
          ) ORDER BY p.package_code)
          FROM vehicle_pricing p WHERE p.vehicle_id = v.id
        ), '[]'::json) AS pricing
      FROM vehicles v
      WHERE v.is_published AND v.archived_at IS NULL
      ORDER BY v.display_order, v.created_at
    `;
    return reply.send({
      vehicles: vehicles.map((vehicle) => ({
        ...vehicle,
        photos: vehicle.photos.map((photo: { url: string }) => ({
          ...photo,
          url: publicImageUrl(photo.url),
        })),
      })),
    });
  });

  app.get("/api/public/policies/:locale", async (request, reply) => {
    const { locale } = request.params as { locale: string };
    if (!["en", "hi", "mr"].includes(locale)) {
      return reply.code(400).send({ error: "Unsupported locale." });
    }
    const policies = await getDatabase()`
      SELECT slug, locale, title, content, version
      FROM policy_documents WHERE locale = ${locale} AND is_published
      ORDER BY slug
    `;
    return reply.send({ policies });
  });

  app.get("/api/public/locations/:locale", async (request, reply) => {
    const { locale } = request.params as { locale: string };
    if (!["en", "hi", "mr"].includes(locale)) {
      return reply.code(400).send({ error: "Unsupported locale." });
    }
    const locations = await getDatabase()`
      SELECT slug,
        CASE ${locale}
          WHEN 'hi' THEN COALESCE(name_hi, name_en)
          WHEN 'mr' THEN COALESCE(name_mr, name_en)
          ELSE name_en
        END AS name,
        locality, address
      FROM pickup_locations
      WHERE is_active AND archived_at IS NULL
      ORDER BY name_en
    `;
    return reply.send({ locations });
  });

  app.get("/api/public/slider", async (_request, reply) => {
    const rows = await getDatabase()`
      SELECT id, storage_path AS "storagePath", file_name AS "fileName",
        mime_type AS "mimeType", file_size AS "fileSize", width, height,
        is_active AS "isActive", position,
        created_at AS "createdAt", updated_at AS "updatedAt"
      FROM homepage_slides
      WHERE is_active = true
      ORDER BY position ASC, created_at ASC
    `;
    return reply.send({
      slides: rows.map((row) => ({
        id: row.id,
        imageId: row.id,
        fileName: row.fileName,
        mimeType: row.mimeType,
        fileSize: Number(row.fileSize),
        width: row.width === null ? undefined : Number(row.width),
        height: row.height === null ? undefined : Number(row.height),
        isActive: Boolean(row.isActive),
        position: Number(row.position),
        createdAt: new Date(row.createdAt).toISOString(),
        updatedAt: new Date(row.updatedAt).toISOString(),
        objectUrl: publicImageUrl(row.storagePath),
      })),
    });
  });

  app.get("/api/public/coupons/validate", async (request, reply) => {
    const query = request.query as { code?: string };
    const code = (query.code ?? "").trim().toUpperCase();
    if (!code) {
      return reply.code(400).send({ valid: false, error: "Enter a coupon code." });
    }
    const [coupon] = await getDatabase()`
      SELECT id, code, discount_percentage AS "discountPercentage", description,
        start_date AS "startDate", expiry_date AS "expiryDate", status,
        max_uses AS "maxUses", is_demo AS "isDemo",
        created_at AS "createdAt", updated_at AS "updatedAt"
      FROM coupons
      WHERE upper(code) = ${code}
      LIMIT 1
    `;
    if (!coupon) {
      return reply.code(404).send({
        valid: false,
        error: "Invalid coupon code. Please check and try again.",
      });
    }
    const todayIst = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    if (coupon.status !== "active") {
      return reply.code(400).send({ valid: false, error: "This coupon is currently inactive." });
    }
    if (todayIst < coupon.startDate) {
      return reply.code(400).send({ valid: false, error: "This coupon is not active yet." });
    }
    if (todayIst > coupon.expiryDate) {
      return reply.code(400).send({ valid: false, error: "This coupon has expired." });
    }
    return reply.send({
      valid: true,
      coupon: {
        ...coupon,
        discountPercentage: Number(coupon.discountPercentage),
        maxUses: coupon.maxUses === null ? undefined : Number(coupon.maxUses),
        createdAt: new Date(coupon.createdAt).toISOString(),
        updatedAt: new Date(coupon.updatedAt).toISOString(),
      },
    });
  });

  app.post("/api/public/grievances", async (request, reply) => {
    const body = requiredBody(request, reply, grievanceSchema);
    if (!body) return;
    const meta = requestMetadata(request);
    const limited = await enforceRateLimits("public-grievance", "", meta.clientAddress, [
      { scope: "grievance-ip", limit: 10, windowSeconds: 900 },
    ]);
    if (!limited.allowed) {
      return reply
        .header("Retry-After", String(limited.retryAfterSeconds ?? 900))
        .code(429)
        .send({ error: "Too many submissions. Please wait a few minutes before trying again." });
    }
    const referenceCode = `ZPY-GRV-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const [created] = await getDatabase()`
      INSERT INTO grievances (
        reference_code, customer_name, contact_phone, contact_email,
        booking_reference, category, subject, description
      ) VALUES (
        ${referenceCode},
        ${body.customerName},
        ${body.contactPhone},
        ${body.contactEmail || null},
        ${body.bookingReference || null},
        ${body.category},
        ${body.subject},
        ${body.description}
      )
      RETURNING id, reference_code AS "referenceCode", status, created_at AS "createdAt"
    `;
    return reply.code(201).send({
      grievance: created
        ? {
            ...created,
            createdAt: new Date(created.createdAt).toISOString(),
          }
        : null,
    });
  });

  app.get("/api/public/feedback", async (_request, reply) => {
    const items = await getDatabase()`
      SELECT id, customer_name AS "customerName", vehicle_slug AS "vehicleSlug",
        rating, comment, created_at AS "createdAt"
      FROM customer_feedback
      WHERE is_published = true
      ORDER BY created_at DESC
      LIMIT 20
    `;
    return reply.send({
      feedback: items.map((item) => ({
        ...item,
        rating: Number(item.rating),
        createdAt: new Date(item.createdAt).toISOString(),
      })),
    });
  });

  app.post("/api/public/feedback", async (request, reply) => {
    const body = requiredBody(request, reply, feedbackSchema);
    if (!body) return;
    const meta = requestMetadata(request);
    const limited = await enforceRateLimits("public-feedback", "", meta.clientAddress, [
      { scope: "feedback-ip", limit: 10, windowSeconds: 900 },
    ]);
    if (!limited.allowed) {
      return reply
        .header("Retry-After", String(limited.retryAfterSeconds ?? 900))
        .code(429)
        .send({ error: "Too many feedback submissions. Please try again shortly." });
    }
    const [created] = await getDatabase()`
      INSERT INTO customer_feedback (
        customer_name, contact_phone, vehicle_slug, rating, comment
      ) VALUES (
        ${body.customerName},
        ${body.contactPhone || null},
        ${body.vehicleSlug || null},
        ${body.rating},
        ${body.comment}
      )
      RETURNING id, customer_name AS "customerName", vehicle_slug AS "vehicleSlug",
        rating, comment, created_at AS "createdAt"
    `;
    return reply.code(201).send({
      feedback: created
        ? {
            ...created,
            rating: Number(created.rating),
            createdAt: new Date(created.createdAt).toISOString(),
          }
        : null,
    });
  });

  app.post("/api/public/towing", async (request, reply) => {
    const body = requiredBody(request, reply, towingSchema);
    if (!body) return;
    const meta = requestMetadata(request);
    const limited = await enforceRateLimits("public-towing", "", meta.clientAddress, [
      { scope: "towing-ip", limit: 10, windowSeconds: 900 },
    ]);
    if (!limited.allowed) {
      return reply
        .header("Retry-After", String(limited.retryAfterSeconds ?? 900))
        .code(429)
        .send({ error: "Too many towing requests. Please call our helpline directly." });
    }
    const referenceCode = `ZPY-TOW-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const [created] = await getDatabase()`
      INSERT INTO towing_requests (
        reference_code, service_type, vehicle_details, pickup_location, contact_phone, notes
      ) VALUES (
        ${referenceCode},
        ${body.serviceType},
        ${body.vehicleDetails},
        ${body.pickupLocation},
        ${body.contactPhone},
        ${body.notes || ""}
      )
      RETURNING id, reference_code AS "referenceCode", status, created_at AS "createdAt"
    `;
    return reply.code(201).send({
      towing: created
        ? {
            ...created,
            createdAt: new Date(created.createdAt).toISOString(),
          }
        : null,
    });
  });

  app.post("/api/enquiries", async (request, reply) => {
    const authenticated = await getCurrentUser(request, reply);
    if (reply.sent) return;
    if (!authenticated) {
      return reply.code(401).send({ error: "Sign in with a customer account to submit an enquiry." });
    }
    if (authenticated.role !== "CUSTOMER") {
      return reply.code(403).send({ error: "Only customer accounts can submit rental enquiries." });
    }

    const body = requiredBody(request, reply, enquirySchema);
    if (!body) return;
    if (new Date(body.returnAt) <= new Date(body.pickupAt)) {
      return reply.code(400).send({ error: "Return time must be after pickup time." });
    }
    const meta = requestMetadata(request);
    const limited = await enforceRateLimits("customer-enquiry", "", meta.clientAddress, [
      { scope: "enquiry-ip", limit: 5, windowSeconds: 900 },
    ]);
    if (!limited.allowed) {
      return reply.header("Retry-After", String(limited.retryAfterSeconds ?? 900))
        .code(429).send({ error: "Too many enquiries. Please wait before trying again." });
    }
    const db = getDatabase();
    let vehicleId: string | null = null;
    let vehicleName: string | null = null;
    let priceSnapshot: Record<string, unknown> = {};
    if (body.vehicleSlug) {
      const [vehicle] = await db`
        SELECT id, display_name AS "displayName", is_available AS "isAvailable"
        FROM vehicles WHERE slug = ${body.vehicleSlug} AND is_published AND archived_at IS NULL
      `;
      if (!vehicle) return reply.code(400).send({ error: "Selected vehicle is not available for enquiries." });
      vehicleId = vehicle.id;
      vehicleName = vehicle.displayName;
      if (body.packageCode) {
        const [price] = await db`
          SELECT package_code AS "packageCode", pricing_status AS "pricingStatus",
            amount_inr AS "amountInr", included_km AS "includedKm",
            extra_km_charge_inr AS "extraKmChargeInr"
          FROM vehicle_pricing WHERE vehicle_id = ${vehicle.id} AND package_code = ${body.packageCode}
        `;
        if (price) priceSnapshot = price;
      }
    }
    let locationId: string | null = null;
    let locationName: string | null = null;
    if (body.pickupLocationSlug) {
      const [location] = await db`
        SELECT id, name_en AS name FROM pickup_locations
        WHERE slug = ${body.pickupLocationSlug} AND is_active AND archived_at IS NULL
      `;
      if (!location) return reply.code(400).send({ error: "Selected pickup point is no longer active." });
      locationId = location.id;
      locationName = location.name;
    }
    const [enquiry] = await db`
      INSERT INTO enquiries (
        customer_id, vehicle_id, vehicle_name_snapshot, package_code,
        pickup_location_id, pickup_location_snapshot, pickup_at, return_at,
        customer_name, customer_note, price_snapshot
      ) VALUES (
        ${authenticated.id}, ${vehicleId},
        ${vehicleName}, ${body.packageCode}, ${locationId}, ${locationName},
        ${new Date(body.pickupAt)}, ${new Date(body.returnAt)},
        ${body.customerName || authenticated.displayName || null}, ${body.customerNote ?? ""},
        ${JSON.stringify(priceSnapshot)}::jsonb
      )
      RETURNING id, created_at AS "createdAt"
    `;
    return reply.code(201).send({ enquiry });
  });

  registerAccountRoutes(app);
  registerAdminRoutes(app);
  return app;
}

const isProductionOrRender =
  process.env.RENDER === "true" || process.env.NODE_ENV === "production";
const port = Number(process.env.PORT ?? (process.env.RENDER === "true" ? 10000 : 4000));
const host = isProductionOrRender ? "0.0.0.0" : (process.env.HOST ?? "0.0.0.0");

if (process.env.NODE_ENV !== "test") {
  const app = createServer();
  const address = await app.listen({ port, host });
  console.log(`Server started successfully at ${address} (host: ${host}, port: ${port})`);
}
