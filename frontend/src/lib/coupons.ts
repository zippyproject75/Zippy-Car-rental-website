import { addDaysToDateKey, businessDateKey, isValidDateKey } from "@/lib/dates";
import type {
  Coupon,
  CouponDraft,
  CouponEffectiveStatus,
  CouponSortDirection,
  CouponSortField,
  CouponStats,
  CouponStatusFilter,
  CouponValidationErrors,
  DiscountPreview,
} from "@/types/coupon";

/** Uppercase alphanumeric charset excluding easily confused characters (0/O, 1/I/L). */
const RANDOM_CODE_CHARSET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const CODE_PATTERN = /^[A-Z0-9_-]{3,32}$/;

/** Trims outer whitespace and normalizes coupon codes to uppercase. */
export function normalizeCouponCode(raw: string): string {
  return raw.trim().toUpperCase();
}

/** Round to 2 decimal places using integer paise arithmetic to avoid float drift. */
function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/** Generate a cryptographically random character index using rejection sampling. */
function getCryptoRandomIndex(maxExclusive: number): number {
  const cryptoApi = globalThis.crypto;
  if (!cryptoApi?.getRandomValues) {
    throw new Error("Cryptographic randomness is not available in this browser.");
  }

  const maxUnbiased = Math.floor(256 / maxExclusive) * maxExclusive;
  const buffer = new Uint8Array(1);
  let byte = 0;
  do {
    cryptoApi.getRandomValues(buffer);
    byte = buffer[0] ?? 0;
  } while (byte >= maxUnbiased);

  return byte % maxExclusive;
}

/**
 * Generates a unique, uppercase alphanumeric coupon code using browser cryptographic randomness.
 * Checks existing coupon records case-insensitively before returning.
 */
export function generateRandomCouponCode(
  existingCoupons: readonly Pick<Coupon, "code">[],
  options?: { prefix?: string; randomLength?: number; excludeCode?: string },
): string {
  const prefix = normalizeCouponCode(options?.prefix ?? "ZPY");
  const randomLength = Math.max(4, Math.min(12, options?.randomLength ?? 5));
  const existingSet = new Set(existingCoupons.map((coupon) => normalizeCouponCode(coupon.code)));
  if (options?.excludeCode) {
    existingSet.delete(normalizeCouponCode(options.excludeCode));
  }

  for (let attempt = 0; attempt < 50; attempt += 1) {
    let suffix = "";
    for (let i = 0; i < randomLength; i += 1) {
      suffix += RANDOM_CODE_CHARSET[getCryptoRandomIndex(RANDOM_CODE_CHARSET.length)];
    }
    const candidate = `${prefix}${suffix}`;
    if (!existingSet.has(candidate)) {
      return candidate;
    }
  }

  throw new Error("Unable to generate a unique coupon code. Please try again.");
}

/** Generates a unique identifier for a newly created coupon record. */
export function generateCouponId(): string {
  if (globalThis.crypto?.randomUUID) {
    return `cpn_${globalThis.crypto.randomUUID()}`;
  }
  const bytes = new Uint8Array(8);
  globalThis.crypto?.getRandomValues?.(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `cpn_${Date.now().toString(36)}_${hex || "local"}`;
}

/** Returns today's YYYY-MM-DD key in the Zippy business timezone (Asia/Kolkata). */
export function getTodayBusinessDateKey(now: Date = new Date()): string {
  return businessDateKey(now);
}

/** Returns default dates for a newly opened Create Coupon form. */
export function createEmptyCouponDraft(now: Date = new Date()): CouponDraft {
  const startDate = getTodayBusinessDateKey(now);
  const expiryDate = addDaysToDateKey(startDate, 30);
  return {
    code: "",
    discountPercentage: "10",
    description: "",
    startDate,
    expiryDate,
    status: "active",
    maxUses: "",
  };
}

/** Converts an existing Coupon record into editable form draft values. */
export function couponToDraft(coupon: Coupon): CouponDraft {
  return {
    code: coupon.code,
    discountPercentage: String(coupon.discountPercentage),
    description: coupon.description ?? "",
    startDate: coupon.startDate,
    expiryDate: coupon.expiryDate,
    status: coupon.status,
    maxUses: coupon.maxUses !== undefined ? String(coupon.maxUses) : "",
  };
}

/**
 * Derives the effective lifecycle status by combining administrative status and validity dates.
 * Administrative disablement takes precedence; otherwise dates determine scheduled/active/expired.
 */
export function getEffectiveCouponStatus(
  coupon: Pick<Coupon, "status" | "startDate" | "expiryDate">,
  todayKey: string = getTodayBusinessDateKey(),
): CouponEffectiveStatus {
  if (coupon.status === "inactive") return "inactive";
  if (todayKey < coupon.startDate) return "scheduled";
  if (todayKey > coupon.expiryDate) return "expired";
  return "active";
}

/** Computes dynamic dashboard statistics across all stored coupons. */
export function calculateCouponStats(
  coupons: readonly Coupon[],
  todayKey: string = getTodayBusinessDateKey(),
): CouponStats {
  const stats: CouponStats = {
    total: coupons.length,
    active: 0,
    inactive: 0,
    expired: 0,
    scheduled: 0,
  };

  for (const coupon of coupons) {
    const effective = getEffectiveCouponStatus(coupon, todayKey);
    stats[effective] += 1;
  }

  return stats;
}

export type CouponValidationResult =
  | {
      ok: true;
      value: {
        code: string;
        discountPercentage: number;
        description?: string;
        startDate: string;
        expiryDate: string;
        status: "active" | "inactive";
        maxUses?: number;
      };
    }
  | {
      ok: false;
      errors: CouponValidationErrors;
    };

/** Validates and normalizes coupon form input before creating or updating a record. */
export function validateCouponDraft(
  draft: CouponDraft,
  existingCoupons: readonly Coupon[],
  editingCouponId?: string,
): CouponValidationResult {
  const errors: CouponValidationErrors = {};
  const normalizedCode = normalizeCouponCode(draft.code);

  if (!normalizedCode) {
    errors.code = "Enter a coupon code or generate one automatically.";
  } else if (!CODE_PATTERN.test(normalizedCode)) {
    errors.code =
      "Use 3–32 characters with letters, numbers, hyphens (-), or underscores (_) only.";
  } else {
    const duplicate = existingCoupons.find(
      (coupon) =>
        coupon.id !== editingCouponId && normalizeCouponCode(coupon.code) === normalizedCode,
    );
    if (duplicate) {
      errors.code = `Coupon code "${normalizedCode}" already exists. Choose a unique code.`;
    }
  }

  const rawDiscount = draft.discountPercentage.trim();
  const parsedDiscount = rawDiscount === "" ? Number.NaN : Number(rawDiscount);
  if (!rawDiscount || !Number.isFinite(parsedDiscount)) {
    errors.discountPercentage = "Enter a valid discount percentage between 1 and 100.";
  } else if (parsedDiscount <= 0) {
    errors.discountPercentage = "Discount percentage must be greater than 0%.";
  } else if (parsedDiscount > 100) {
    errors.discountPercentage = "Discount percentage cannot exceed 100%.";
  }

  const startDate = draft.startDate.trim();
  const expiryDate = draft.expiryDate.trim();
  const validStart = isValidDateKey(startDate);
  const validExpiry = isValidDateKey(expiryDate);

  if (!startDate) {
    errors.startDate = "Select a start date.";
  } else if (!validStart) {
    errors.startDate = "Enter a valid start date.";
  }

  if (!expiryDate) {
    errors.expiryDate = "Select an expiry date.";
  } else if (!validExpiry) {
    errors.expiryDate = "Enter a valid expiry date.";
  } else if (validStart && expiryDate < startDate) {
    errors.expiryDate = "Expiry date cannot be earlier than the start date.";
  }

  const rawMaxUses = draft.maxUses.trim();
  let parsedMaxUses: number | undefined;
  if (rawMaxUses !== "") {
    const candidate = Number(rawMaxUses);
    if (!Number.isFinite(candidate) || !Number.isInteger(candidate) || candidate < 1) {
      errors.maxUses = "Usage limit must be a whole number of at least 1.";
    } else if (candidate > 1_000_000) {
      errors.maxUses = "Usage limit cannot exceed 1,000,000.";
    } else {
      parsedMaxUses = candidate;
    }
  }

  const trimmedDescription = draft.description.trim();
  if (trimmedDescription.length > 240) {
    errors.description = "Description cannot exceed 240 characters.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      code: normalizedCode,
      discountPercentage: roundCurrency(parsedDiscount),
      description: trimmedDescription || undefined,
      startDate,
      expiryDate,
      status: draft.status,
      maxUses: parsedMaxUses,
    },
  };
}

/**
 * Calculates administrative discount preview values.
 * Clamps invalid or out-of-range inputs so estimated amounts never become negative.
 */
export function calculateDiscountPreview(
  referenceAmountInput: number,
  discountPercentageInput: number,
): DiscountPreview {
  const referenceAmount =
    Number.isFinite(referenceAmountInput) && referenceAmountInput > 0
      ? roundCurrency(referenceAmountInput)
      : 0;
  const discountPercentage =
    Number.isFinite(discountPercentageInput) && discountPercentageInput > 0
      ? Math.min(100, roundCurrency(discountPercentageInput))
      : 0;

  const rawDiscountAmount = roundCurrency((referenceAmount * discountPercentage) / 100);
  const discountAmount = Math.min(referenceAmount, Math.max(0, rawDiscountAmount));
  const finalAmount = Math.max(0, roundCurrency(referenceAmount - discountAmount));

  return {
    referenceAmount,
    discountPercentage,
    discountAmount,
    finalAmount,
  };
}

/** Filters and sorts coupons for the management listing table and mobile cards. */
export function filterAndSortCoupons(
  coupons: readonly Coupon[],
  options: {
    search: string;
    statusFilter: CouponStatusFilter;
    sortBy: CouponSortField;
    sortDirection: CouponSortDirection;
  },
  todayKey: string = getTodayBusinessDateKey(),
): Coupon[] {
  const query = options.search.trim().toLowerCase();

  const filtered = coupons.filter((coupon) => {
    if (options.statusFilter !== "all") {
      if (getEffectiveCouponStatus(coupon, todayKey) !== options.statusFilter) {
        return false;
      }
    }
    if (!query) return true;
    return (
      coupon.code.toLowerCase().includes(query) ||
      (coupon.description ?? "").toLowerCase().includes(query)
    );
  });

  const factor = options.sortDirection === "asc" ? 1 : -1;
  return [...filtered].sort((a, b) => {
    const left = options.sortBy === "createdAt" ? a.createdAt : a.expiryDate;
    const right = options.sortBy === "createdAt" ? b.createdAt : b.expiryDate;
    if (left === right) {
      return a.code.localeCompare(b.code);
    }
    return left < right ? -1 * factor : 1 * factor;
  });
}

/** Formats a clean shareable text snippet for admins distributing a coupon to customers. */
export function formatCouponShareText(coupon: Coupon): string {
  const parts = [`Zippy Car Rental Coupon: ${coupon.code} (${coupon.discountPercentage}% OFF)`];
  if (coupon.description) {
    parts.push(coupon.description);
  }
  parts.push(`Valid from ${coupon.startDate} to ${coupon.expiryDate}.`);
  return parts.join(" — ");
}
