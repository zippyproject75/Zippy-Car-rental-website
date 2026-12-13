import { describe, expect, it } from "vitest";
import {
  calculateCouponStats,
  calculateDiscountPreview,
  filterAndSortCoupons,
  generateRandomCouponCode,
  getEffectiveCouponStatus,
  normalizeCouponCode,
  validateCouponDraft,
} from "@/lib/coupons";
import {
  COUPONS_STORAGE_KEY,
  createStoredCoupon,
  deleteStoredCoupon,
  insertDemoCoupons,
  loadCoupons,
  loadCouponsWithStatus,
  setStoredCouponStatus,
  updateStoredCoupon,
  type StorageLike,
} from "@/services/coupons/storage";
import type { Coupon, CouponDraft } from "@/types/coupon";

function createMemoryStorage(initial: Record<string, string> = {}): StorageLike {
  const map = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

function makeDraft(overrides: Partial<CouponDraft> = {}): CouponDraft {
  return {
    code: "ZIPPY20",
    discountPercentage: "20",
    description: "Weekend promotional discount",
    startDate: "2026-12-01",
    expiryDate: "2026-12-31",
    status: "active",
    maxUses: "100",
    ...overrides,
  };
}

function makeCoupon(overrides: Partial<Coupon> = {}): Coupon {
  return {
    id: "cpn_1",
    code: "ZIPPY20",
    discountPercentage: 20,
    description: "Weekend promo",
    startDate: "2026-12-01",
    expiryDate: "2026-12-31",
    status: "active",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
    ...overrides,
  };
}

describe("coupon normalization and random generation", () => {
  it("trims whitespace and normalizes codes to uppercase", () => {
    expect(normalizeCouponCode("  zippy100  ")).toBe("ZIPPY100");
    expect(normalizeCouponCode("Save20")).toBe("SAVE20");
  });

  it("generates unique uppercase alphanumeric random codes not matching existing records", () => {
    const existing = [makeCoupon({ code: "zippy20" }), makeCoupon({ id: "cpn_2", code: "SAVE10" })];
    const generated = new Set<string>();
    for (let i = 0; i < 20; i += 1) {
      const code = generateRandomCouponCode(existing);
      expect(code).toMatch(/^[A-Z0-9]{8}$/);
      expect(code).not.toBe("ZIPPY20");
      expect(code).not.toBe("SAVE10");
      generated.add(code);
    }
    expect(generated.size).toBeGreaterThan(15);
  });
});

describe("coupon validation", () => {
  it("accepts valid 10%, 20%, and 50% discounts and normalizes code", () => {
    for (const pct of ["10", "20", "50"]) {
      const result = validateCouponDraft(
        makeDraft({ code: "  save10 ", discountPercentage: pct }),
        [],
      );
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.code).toBe("SAVE10");
        expect(result.value.discountPercentage).toBe(Number(pct));
      }
    }
  });

  it("rejects 0%, negative values, values above 100%, and non-numeric discount input", () => {
    for (const bad of ["0", "-5", "100.01", "150", "", "abc"]) {
      const result = validateCouponDraft(makeDraft({ discountPercentage: bad }), []);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errors.discountPercentage).toBeTruthy();
      }
    }
  });

  it("rejects duplicate coupon codes regardless of letter casing", () => {
    const existing = [makeCoupon({ id: "cpn_existing", code: "WELCOME15" })];
    const duplicate = validateCouponDraft(makeDraft({ code: "welcome15" }), existing);
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.errors.code).toContain("WELCOME15");
    }

    // Editing the same coupon should allow keeping its own code.
    const selfEdit = validateCouponDraft(
      makeDraft({ code: "welcome15" }),
      existing,
      "cpn_existing",
    );
    expect(selfEdit.ok).toBe(true);
  });

  it("rejects expiry dates earlier than start date", () => {
    const result = validateCouponDraft(
      makeDraft({ startDate: "2026-12-20", expiryDate: "2026-12-10" }),
      [],
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.expiryDate).toBeTruthy();
    }
  });
});

describe("effective status and statistics", () => {
  it("derives active, scheduled, expired, and inactive statuses independently of admin toggle", () => {
    const today = "2026-12-13";
    expect(
      getEffectiveCouponStatus(
        { status: "active", startDate: "2026-12-01", expiryDate: "2026-12-31" },
        today,
      ),
    ).toBe("active");
    expect(
      getEffectiveCouponStatus(
        { status: "active", startDate: "2026-12-20", expiryDate: "2026-12-31" },
        today,
      ),
    ).toBe("scheduled");
    expect(
      getEffectiveCouponStatus(
        { status: "active", startDate: "2026-11-01", expiryDate: "2026-12-10" },
        today,
      ),
    ).toBe("expired");
    expect(
      getEffectiveCouponStatus(
        { status: "inactive", startDate: "2026-12-01", expiryDate: "2026-12-31" },
        today,
      ),
    ).toBe("inactive");
    // Even if expiry passed or start is future, admin-disabled shows inactive.
    expect(
      getEffectiveCouponStatus(
        { status: "inactive", startDate: "2026-11-01", expiryDate: "2026-11-30" },
        today,
      ),
    ).toBe("inactive");
  });

  it("calculates dynamic dashboard stats accurately", () => {
    const today = "2026-12-13";
    const coupons = [
      makeCoupon({
        id: "1",
        code: "ACT1",
        status: "active",
        startDate: "2026-12-01",
        expiryDate: "2026-12-31",
      }),
      makeCoupon({
        id: "2",
        code: "SCH1",
        status: "active",
        startDate: "2026-12-20",
        expiryDate: "2026-12-31",
      }),
      makeCoupon({
        id: "3",
        code: "EXP1",
        status: "active",
        startDate: "2026-11-01",
        expiryDate: "2026-12-01",
      }),
      makeCoupon({
        id: "4",
        code: "INA1",
        status: "inactive",
        startDate: "2026-12-01",
        expiryDate: "2026-12-31",
      }),
    ];

    expect(calculateCouponStats(coupons, today)).toEqual({
      total: 4,
      active: 1,
      inactive: 1,
      expired: 1,
      scheduled: 1,
    });
  });

  it("filters by search and effective status and sorts by dates", () => {
    const today = "2026-12-13";
    const coupons = [
      makeCoupon({
        id: "1",
        code: "ZIPPY20",
        createdAt: "2026-12-01T00:00:00Z",
        expiryDate: "2026-12-25",
      }),
      makeCoupon({
        id: "2",
        code: "SAVE10",
        createdAt: "2026-12-05T00:00:00Z",
        expiryDate: "2026-12-15",
        status: "inactive",
      }),
      makeCoupon({
        id: "3",
        code: "WELCOME15",
        createdAt: "2026-12-03T00:00:00Z",
        expiryDate: "2026-12-30",
      }),
    ];

    expect(
      filterAndSortCoupons(
        coupons,
        { search: "zip", statusFilter: "active", sortBy: "createdAt", sortDirection: "desc" },
        today,
      ).map((c) => c.code),
    ).toEqual(["ZIPPY20"]);

    expect(
      filterAndSortCoupons(
        coupons,
        { search: "", statusFilter: "all", sortBy: "expiryDate", sortDirection: "asc" },
        today,
      ).map((c) => c.code),
    ).toEqual(["SAVE10", "ZIPPY20", "WELCOME15"]);
  });
});

describe("live discount preview calculation", () => {
  it("computes accurate discount amounts for 10%, 20%, and 50%", () => {
    expect(calculateDiscountPreview(2000, 10)).toEqual({
      referenceAmount: 2000,
      discountPercentage: 10,
      discountAmount: 200,
      finalAmount: 1800,
    });
    expect(calculateDiscountPreview(2000, 20)).toEqual({
      referenceAmount: 2000,
      discountPercentage: 20,
      discountAmount: 400,
      finalAmount: 1600,
    });
    expect(calculateDiscountPreview(2500, 50)).toEqual({
      referenceAmount: 2500,
      discountPercentage: 50,
      discountAmount: 1250,
      finalAmount: 1250,
    });
  });

  it("prevents negative final amounts even for invalid or negative inputs", () => {
    expect(calculateDiscountPreview(-500, 20).finalAmount).toBe(0);
    expect(calculateDiscountPreview(1000, 150).finalAmount).toBe(0);
    expect(calculateDiscountPreview(Number.NaN, 20)).toEqual({
      referenceAmount: 0,
      discountPercentage: 20,
      discountAmount: 0,
      finalAmount: 0,
    });
  });
});

describe("localStorage coupon persistence", () => {
  it("handles missing storage and malformed JSON safely without crashing", () => {
    expect(loadCoupons(null)).toEqual([]);
    expect(loadCoupons(createMemoryStorage())).toEqual([]);

    const malformed = createMemoryStorage({ [COUPONS_STORAGE_KEY]: "{not-valid-json" });
    expect(loadCouponsWithStatus(malformed)).toEqual({ coupons: [], corrupted: true });

    const nonArray = createMemoryStorage({ [COUPONS_STORAGE_KEY]: '{"foo":"bar"}' });
    expect(loadCouponsWithStatus(nonArray)).toEqual({ coupons: [], corrupted: true });
  });

  it("persists create, edit, status toggle, and delete operations", () => {
    const storage = createMemoryStorage();
    const now = new Date("2026-12-13T09:00:00.000Z");

    const created = createStoredCoupon(makeDraft({ code: "brezza10", discountPercentage: "10" }), {
      storage,
      now,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    expect(loadCoupons(storage)).toHaveLength(1);
    expect(loadCoupons(storage)[0]?.code).toBe("BREZZA10");

    // Duplicate creation rejected
    const dup = createStoredCoupon(makeDraft({ code: "BREZZA10" }), { storage, now });
    expect(dup.ok).toBe(false);

    // Update coupon discount and code
    const updated = updateStoredCoupon(
      created.coupon.id,
      makeDraft({ code: "BREZZA25", discountPercentage: "25" }),
      { storage, now: new Date("2026-12-13T10:00:00.000Z") },
    );
    expect(updated.ok).toBe(true);
    expect(loadCoupons(storage)[0]?.discountPercentage).toBe(25);
    expect(loadCoupons(storage)[0]?.code).toBe("BREZZA25");

    // Toggle status
    const deactivated = setStoredCouponStatus(created.coupon.id, "inactive", { storage, now });
    expect(deactivated.ok).toBe(true);
    expect(loadCoupons(storage)[0]?.status).toBe("inactive");

    const activated = setStoredCouponStatus(created.coupon.id, "active", { storage, now });
    expect(activated.ok).toBe(true);
    expect(loadCoupons(storage)[0]?.status).toBe("active");

    // Delete coupon
    const deleted = deleteStoredCoupon(created.coupon.id, { storage });
    expect(deleted.ok).toBe(true);
    expect(loadCoupons(storage)).toEqual([]);
  });

  it("inserts demo coupons without overwriting administrator-created coupons", () => {
    const storage = createMemoryStorage();
    const now = new Date("2026-12-13T09:00:00.000Z");
    createStoredCoupon(makeDraft({ code: "ZIPPY20", discountPercentage: "35" }), { storage, now });

    const afterDemo = insertDemoCoupons({ storage, now });
    const adminZippy20 = afterDemo.find((c) => c.code === "ZIPPY20");
    expect(adminZippy20?.discountPercentage).toBe(35);
    expect(adminZippy20?.isDemo).toBeUndefined();
    expect(afterDemo.some((c) => c.code === "WELCOME15" && c.isDemo)).toBe(true);
  });
});
