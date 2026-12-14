import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { classifyBookingBucket, isValidCustomerPhone } from "../src/routes/account.js";
import type { AuthenticatedUser } from "../src/auth/session.js";

const mockGetCurrentUser = vi.fn<() => Promise<AuthenticatedUser | null>>();
const mockDbUnsafe = vi.fn();
const mockDbTag = vi.fn();

vi.mock("../src/auth/session.js", () => ({
  getCurrentUser: (...args: unknown[]) => mockGetCurrentUser(...(args as [])),
}));

vi.mock("../src/auth/database.js", () => {
  const fn = (...args: unknown[]) => mockDbTag(...args);
  fn.unsafe = (...args: unknown[]) => mockDbUnsafe(...args);
  return {
    getDatabase: () => fn,
  };
});

const { createServer } = await import("../src/server.js");

const customerA: AuthenticatedUser = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "customer.a@example.test",
  pendingEmail: null,
  displayName: "Aarav Sharma",
  phone: "+91 98765 43210",
  avatarUrl: null,
  createdAt: "2026-01-10T10:00:00.000Z",
  authProvider: "email",
  role: "CUSTOMER",
};

const adminUser: AuthenticatedUser = {
  id: "22222222-2222-4222-8222-222222222222",
  email: "owner@example.test",
  pendingEmail: null,
  displayName: "Zippy Owner",
  phone: null,
  avatarUrl: null,
  createdAt: "2026-01-01T10:00:00.000Z",
  authProvider: "email",
  role: "SUPER_ADMIN",
};

const originHeaders = {
  origin: process.env.FRONTEND_ORIGIN ?? "http://localhost:3000",
  "sec-fetch-site": "same-origin",
};

describe("customer account & booking history API", () => {
  beforeEach(() => {
    mockGetCurrentUser.mockReset();
    mockDbUnsafe.mockReset();
    mockDbTag.mockReset();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("blocks unauthenticated access to all customer account and booking routes", async () => {
    mockGetCurrentUser.mockResolvedValue(null);
    const server = createServer();
    try {
      const profileRes = await server.inject({ method: "GET", url: "/api/account/profile" });
      expect(profileRes.statusCode).toBe(401);

      const patchRes = await server.inject({
        method: "PATCH",
        url: "/api/account",
        headers: originHeaders,
        payload: { displayName: "Test" },
      });
      expect(patchRes.statusCode).toBe(401);

      const bookingsRes = await server.inject({ method: "GET", url: "/api/account/bookings" });
      expect(bookingsRes.statusCode).toBe(401);

      const detailRes = await server.inject({
        method: "GET",
        url: "/api/account/bookings/33333333-3333-4333-8333-333333333333",
      });
      expect(detailRes.statusCode).toBe(401);

      const avatarDelRes = await server.inject({
        method: "DELETE",
        url: "/api/account/avatar",
        headers: originHeaders,
      });
      expect(avatarDelRes.statusCode).toBe(401);
    } finally {
      await server.close();
    }
  });

  it("forbids non-customer roles from customer account routes", async () => {
    mockGetCurrentUser.mockResolvedValue(adminUser);
    const server = createServer();
    try {
      const profileRes = await server.inject({ method: "GET", url: "/api/account/profile" });
      expect(profileRes.statusCode).toBe(403);

      const bookingsRes = await server.inject({ method: "GET", url: "/api/account/bookings" });
      expect(bookingsRes.statusCode).toBe(403);
    } finally {
      await server.close();
    }
  });

  it("validates profile update payloads and rejects protected fields or invalid mobile numbers", async () => {
    mockGetCurrentUser.mockResolvedValue(customerA);
    const server = createServer();
    try {
      const invalidPhone = await server.inject({
        method: "PATCH",
        url: "/api/account",
        headers: originHeaders,
        payload: { displayName: "Aarav", phone: "12345" },
      });
      expect(invalidPhone.statusCode).toBe(400);

      const protectedField = await server.inject({
        method: "PATCH",
        url: "/api/account",
        headers: originHeaders,
        payload: { displayName: "Aarav", role: "SUPER_ADMIN" },
      });
      expect(protectedField.statusCode).toBe(400);

      const emptyName = await server.inject({
        method: "PATCH",
        url: "/api/account",
        headers: originHeaders,
        payload: { displayName: "   " },
      });
      expect(emptyName.statusCode).toBe(400);
    } finally {
      await server.close();
    }
  });

  it("updates authenticated customer profile and returns refreshed profile data", async () => {
    mockGetCurrentUser.mockResolvedValue(customerA);
    mockDbTag.mockResolvedValue([
      {
        displayName: "Aarav Updated",
        phone: "9876543210",
        avatarPath: null,
        createdAt: "2026-01-10T10:00:00.000Z",
      },
    ]);

    const server = createServer();
    try {
      const res = await server.inject({
        method: "PATCH",
        url: "/api/account",
        headers: originHeaders,
        payload: { displayName: "Aarav Updated", phone: "9876543210" },
      });
      expect(res.statusCode).toBe(200);
      const body = res.json() as { user: AuthenticatedUser };
      expect(body.user.displayName).toBe("Aarav Updated");
      expect(body.user.phone).toBe("9876543210");
      expect(body.user.id).toBe(customerA.id);
    } finally {
      await server.close();
    }
  });

  it("scopes booking history strictly to the authenticated customer and computes dynamic summary", async () => {
    mockGetCurrentUser.mockResolvedValue(customerA);
    mockDbUnsafe.mockResolvedValue([
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        vehicleSlug: "fronx",
        vehicleName: "Maruti Suzuki Fronx",
        vehicleMake: "Maruti Suzuki",
        vehicleModel: "Fronx",
        vehicleCategory: "compact-suv",
        vehiclePhotoPath: "/images/cars/fronx.jpeg",
        packageCode: "12-hour",
        pickupLocation: "Ganga Dham",
        pickupLocality: "Pune",
        pickupAddress: "Ganga Dham, Pune",
        pickupAt: "2030-01-10T05:00:00.000Z",
        returnAt: "2030-01-10T17:00:00.000Z",
        customerName: null,
        customerNote: "Security Deposit: Cash Deposit | Payment: Cash",
        status: "CONFIRMED",
        priceSnapshot: { packageCode: "12-hour", pricingStatus: "APPROVED", amountInr: 2000, includedKm: 180, extraKmChargeInr: 10 },
        createdAt: "2026-12-01T10:00:00.000Z",
        updatedAt: "2026-12-01T10:00:00.000Z",
      },
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        vehicleSlug: "baleno",
        vehicleName: "Maruti Suzuki Baleno",
        vehicleMake: "Maruti Suzuki",
        vehicleModel: "Baleno",
        vehicleCategory: "hatchback",
        vehiclePhotoPath: null,
        packageCode: "12-hour",
        pickupLocation: "Undri",
        pickupLocality: "Pune",
        pickupAddress: "Undri, Pune",
        pickupAt: "2026-11-10T05:00:00.000Z",
        returnAt: "2026-11-10T17:00:00.000Z",
        customerName: "Aarav Sharma",
        customerNote: "",
        status: "COMPLETED",
        priceSnapshot: { packageCode: "12-hour", pricingStatus: "APPROVED", amountInr: 1700, includedKm: 180, extraKmChargeInr: 10 },
        createdAt: "2026-11-01T10:00:00.000Z",
        updatedAt: "2026-11-11T10:00:00.000Z",
      },
    ]);

    const server = createServer();
    try {
      const res = await server.inject({ method: "GET", url: "/api/account/bookings" });
      expect(res.statusCode).toBe(200);
      expect(mockDbUnsafe).toHaveBeenCalledWith(
        expect.stringContaining("WHERE e.customer_id = $1"),
        [customerA.id],
      );
      const body = res.json() as {
        bookings: Array<{ id: string; reference: string; durationMinutes: number; vehicleImage: string | null }>;
        summary: { total: number; upcoming: number; ongoing: number; completed: number; cancelled: number };
      };
      expect(body.summary).toEqual({
        total: 2,
        upcoming: 1,
        ongoing: 0,
        completed: 1,
        cancelled: 0,
      });
      expect(body.bookings[0]?.reference).toBe("ZPY-AAAAAAAA");
      expect(body.bookings[0]?.durationMinutes).toBe(720);
      expect(body.bookings[1]?.vehicleImage).toBe("/images/cars/baleno.png");
      expect(JSON.stringify(body)).not.toContain("internalNotes");
    } finally {
      await server.close();
    }
  });

  it("prevents IDOR on booking detail requests by scoping lookup to authenticated customer ID", async () => {
    mockGetCurrentUser.mockResolvedValue(customerA);
    mockDbUnsafe.mockResolvedValue([]);

    const server = createServer();
    try {
      const badUuid = await server.inject({
        method: "GET",
        url: "/api/account/bookings/not-a-uuid",
      });
      expect(badUuid.statusCode).toBe(400);

      const otherCustomersBooking = await server.inject({
        method: "GET",
        url: "/api/account/bookings/99999999-9999-4999-8999-999999999999",
      });
      expect(otherCustomersBooking.statusCode).toBe(404);
      expect(mockDbUnsafe).toHaveBeenCalledWith(
        expect.stringContaining("WHERE e.id = $1 AND e.customer_id = $2"),
        ["99999999-9999-4999-8999-999999999999", customerA.id],
      );
    } finally {
      await server.close();
    }
  });
});

describe("phone validation and booking status buckets", () => {
  it("validates Indian and international phone formats", () => {
    expect(isValidCustomerPhone("9876543210")).toBe(true);
    expect(isValidCustomerPhone("+91 98765 43210")).toBe(true);
    expect(isValidCustomerPhone("+1 (555) 123-4567")).toBe(true);
    expect(isValidCustomerPhone("1234567890")).toBe(false);
    expect(isValidCustomerPhone("12345")).toBe(false);
    expect(isValidCustomerPhone("invalid-phone")).toBe(false);
  });

  it("classifies bookings accurately into upcoming, ongoing, completed, and cancelled", () => {
    const now = new Date("2026-12-14T12:00:00.000Z");
    expect(classifyBookingBucket("CANCELLED", null, null, now)).toBe("cancelled");
    expect(classifyBookingBucket("COMPLETED", null, null, now)).toBe("completed");
    expect(
      classifyBookingBucket(
        "CONFIRMED",
        "2026-12-14T10:00:00.000Z",
        "2026-12-14T22:00:00.000Z",
        now,
      ),
    ).toBe("ongoing");
    expect(
      classifyBookingBucket(
        "CONFIRMED",
        "2026-12-15T10:00:00.000Z",
        "2026-12-15T22:00:00.000Z",
        now,
      ),
    ).toBe("upcoming");
    expect(classifyBookingBucket("NEW", "2026-12-15T10:00:00.000Z", "2026-12-15T22:00:00.000Z", now)).toBe(
      "upcoming",
    );
  });
});
