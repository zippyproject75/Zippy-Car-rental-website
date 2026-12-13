import { addDaysToDateKey } from "@/lib/dates";
import {
  generateCouponId,
  getTodayBusinessDateKey,
  normalizeCouponCode,
  validateCouponDraft,
} from "@/lib/coupons";
import type { Coupon, CouponAdminStatus, CouponDraft } from "@/types/coupon";

export const COUPONS_STORAGE_KEY = "zippy_admin_coupons";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidStoredCoupon(value: unknown): value is Coupon {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.code === "string" &&
    value.code.trim().length > 0 &&
    typeof value.discountPercentage === "number" &&
    Number.isFinite(value.discountPercentage) &&
    value.discountPercentage > 0 &&
    value.discountPercentage <= 100 &&
    typeof value.startDate === "string" &&
    typeof value.expiryDate === "string" &&
    (value.status === "active" || value.status === "inactive") &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    (value.description === undefined || typeof value.description === "string") &&
    (value.maxUses === undefined ||
      (typeof value.maxUses === "number" && Number.isInteger(value.maxUses) && value.maxUses >= 1))
  );
}

export interface LoadCouponsResult {
  coupons: Coupon[];
  corrupted: boolean;
}

/**
 * Reads coupons from localStorage without mutating or overwriting existing data.
 * Safely handles missing storage, empty keys, and malformed JSON.
 */
export function loadCouponsWithStatus(
  storage: StorageLike | null = getDefaultStorage(),
): LoadCouponsResult {
  if (!storage) return { coupons: [], corrupted: false };
  try {
    const raw = storage.getItem(COUPONS_STORAGE_KEY);
    if (!raw) return { coupons: [], corrupted: false };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { coupons: [], corrupted: true };
    }

    const seenCodes = new Set<string>();
    const coupons: Coupon[] = [];
    for (const item of parsed) {
      if (!isValidStoredCoupon(item)) continue;
      const normalizedCode = normalizeCouponCode(item.code);
      if (seenCodes.has(normalizedCode)) continue;
      seenCodes.add(normalizedCode);
      coupons.push({
        ...item,
        code: normalizedCode,
      });
    }

    return { coupons, corrupted: false };
  } catch {
    return { coupons: [], corrupted: true };
  }
}

export function loadCoupons(storage: StorageLike | null = getDefaultStorage()): Coupon[] {
  return loadCouponsWithStatus(storage).coupons;
}

/** Persists the complete coupon collection to localStorage. */
export function saveCoupons(
  coupons: readonly Coupon[],
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(COUPONS_STORAGE_KEY, JSON.stringify(coupons));
    return true;
  } catch {
    return false;
  }
}

export type CouponMutationResult =
  | { ok: true; coupon: Coupon; coupons: Coupon[] }
  | { ok: false; error: string };

/** Creates and persists a new coupon record after full validation and uniqueness checks. */
export function createStoredCoupon(
  draft: CouponDraft,
  options?: { storage?: StorageLike | null; now?: Date },
): CouponMutationResult {
  const storage = options?.storage === undefined ? getDefaultStorage() : options.storage;
  const nowIso = (options?.now ?? new Date()).toISOString();
  const existing = loadCoupons(storage);

  const validation = validateCouponDraft(draft, existing);
  if (!validation.ok) {
    const firstError = Object.values(validation.errors)[0] ?? "Invalid coupon details.";
    return { ok: false, error: firstError };
  }

  const created: Coupon = {
    id: generateCouponId(),
    code: validation.value.code,
    discountPercentage: validation.value.discountPercentage,
    description: validation.value.description,
    startDate: validation.value.startDate,
    expiryDate: validation.value.expiryDate,
    status: validation.value.status,
    maxUses: validation.value.maxUses,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const next = [created, ...existing];
  saveCoupons(next, storage);
  return { ok: true, coupon: created, coupons: next };
}

/** Updates an existing coupon record and persists the updated list. */
export function updateStoredCoupon(
  couponId: string,
  draft: CouponDraft,
  options?: { storage?: StorageLike | null; now?: Date },
): CouponMutationResult {
  const storage = options?.storage === undefined ? getDefaultStorage() : options.storage;
  const nowIso = (options?.now ?? new Date()).toISOString();
  const existing = loadCoupons(storage);
  const target = existing.find((item) => item.id === couponId);

  if (!target) {
    return { ok: false, error: "The selected coupon could not be found." };
  }

  const validation = validateCouponDraft(draft, existing, couponId);
  if (!validation.ok) {
    const firstError = Object.values(validation.errors)[0] ?? "Invalid coupon details.";
    return { ok: false, error: firstError };
  }

  const updated: Coupon = {
    ...target,
    code: validation.value.code,
    discountPercentage: validation.value.discountPercentage,
    description: validation.value.description,
    startDate: validation.value.startDate,
    expiryDate: validation.value.expiryDate,
    status: validation.value.status,
    maxUses: validation.value.maxUses,
    updatedAt: nowIso,
  };

  const next = existing.map((item) => (item.id === couponId ? updated : item));
  saveCoupons(next, storage);
  return { ok: true, coupon: updated, coupons: next };
}

/** Toggles or sets administrative active/inactive status for a coupon. */
export function setStoredCouponStatus(
  couponId: string,
  status: CouponAdminStatus,
  options?: { storage?: StorageLike | null; now?: Date },
): CouponMutationResult {
  const storage = options?.storage === undefined ? getDefaultStorage() : options.storage;
  const nowIso = (options?.now ?? new Date()).toISOString();
  const existing = loadCoupons(storage);
  const target = existing.find((item) => item.id === couponId);

  if (!target) {
    return { ok: false, error: "The selected coupon could not be found." };
  }

  const updated: Coupon = {
    ...target,
    status,
    updatedAt: nowIso,
  };
  const next = existing.map((item) => (item.id === couponId ? updated : item));
  saveCoupons(next, storage);
  return { ok: true, coupon: updated, coupons: next };
}

/** Deletes a coupon record by ID and persists the remaining list. */
export function deleteStoredCoupon(
  couponId: string,
  options?: { storage?: StorageLike | null },
): { ok: true; coupons: Coupon[] } | { ok: false; error: string } {
  const storage = options?.storage === undefined ? getDefaultStorage() : options.storage;
  const existing = loadCoupons(storage);
  if (!existing.some((item) => item.id === couponId)) {
    return { ok: false, error: "The selected coupon could not be found." };
  }

  const next = existing.filter((item) => item.id !== couponId);
  saveCoupons(next, storage);
  return { ok: true, coupons: next };
}

/**
 * Generates clearly marked demo coupons for manual QA/previewing.
 * Never overwrites existing administrator-created coupons.
 */
export function insertDemoCoupons(options?: {
  storage?: StorageLike | null;
  now?: Date;
}): Coupon[] {
  const storage = options?.storage === undefined ? getDefaultStorage() : options.storage;
  const now = options?.now ?? new Date();
  const nowIso = now.toISOString();
  const today = getTodayBusinessDateKey(now);
  const existing = loadCoupons(storage);
  const existingCodes = new Set(existing.map((c) => normalizeCouponCode(c.code)));

  const templates: Omit<Coupon, "id" | "createdAt" | "updatedAt">[] = [
    {
      code: "ZIPPY20",
      discountPercentage: 20,
      description: "Demo promotional coupon — 20% off weekend self-drive rentals.",
      startDate: today,
      expiryDate: addDaysToDateKey(today, 30),
      status: "active",
      maxUses: 100,
      isDemo: true,
    },
    {
      code: "WELCOME15",
      discountPercentage: 15,
      description: "Demo welcome discount for first-time Pune renters.",
      startDate: addDaysToDateKey(today, 5),
      expiryDate: addDaysToDateKey(today, 45),
      status: "active",
      maxUses: 50,
      isDemo: true,
    },
    {
      code: "MONSOON10",
      discountPercentage: 10,
      description: "Demo seasonal offer — paused by administrator.",
      startDate: today,
      expiryDate: addDaysToDateKey(today, 14),
      status: "inactive",
      isDemo: true,
    },
    {
      code: "EARLYBIRD25",
      discountPercentage: 25,
      description: "Demo expired promotional campaign.",
      startDate: addDaysToDateKey(today, -30),
      expiryDate: addDaysToDateKey(today, -1),
      status: "active",
      maxUses: 40,
      isDemo: true,
    },
  ];

  const additions: Coupon[] = templates
    .filter((tpl) => !existingCodes.has(tpl.code))
    .map((tpl) => ({
      ...tpl,
      id: generateCouponId(),
      createdAt: nowIso,
      updatedAt: nowIso,
    }));

  const next = [...additions, ...existing];
  saveCoupons(next, storage);
  return next;
}
