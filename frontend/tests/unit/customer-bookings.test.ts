import { describe, expect, it } from "vitest";
import type { CustomerBooking } from "@/lib/auth-types";
import {
  buildBookingInquiryWhatsAppUrl,
  computeBookingsSummary,
  filterCustomerBookings,
  formatRentalDuration,
  formatVehicleCategory,
  getBookingStatusPresentation,
  isValidEmailFormat,
  isValidMobileFormat,
  parseBookingNote,
} from "@/lib/customer-bookings";

const sampleBookings: CustomerBooking[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    reference: "ZPY-11111111",
    vehicleSlug: "fronx",
    vehicleName: "Maruti Suzuki Fronx",
    vehicleMake: "Maruti Suzuki",
    vehicleModel: "Fronx",
    vehicleCategory: "compact-suv",
    vehicleImage: "/images/cars/fronx.jpeg",
    packageCode: "12-hour",
    pickupLocation: "Ganga Dham",
    pickupLocality: "Pune",
    pickupAddress: "Ganga Dham, Pune",
    pickupAt: "2030-01-10T05:00:00.000Z",
    returnAt: "2030-01-10T17:00:00.000Z",
    durationMinutes: 720,
    customerName: "Aarav Sharma",
    customerNote:
      "Security Deposit: Cash Deposit | Payment: UPI (₹1000 booking amount marked as paid) | Coupon: ZIPPY10 (10% OFF)",
    status: "CONFIRMED",
    bucket: "upcoming",
    priceSnapshot: {
      packageCode: "12-hour",
      pricingStatus: "APPROVED",
      amountInr: 2000,
      includedKm: 180,
      extraKmChargeInr: 10,
    },
    createdAt: "2026-12-10T08:00:00.000Z",
    updatedAt: "2026-12-10T09:00:00.000Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    reference: "ZPY-22222222",
    vehicleSlug: "baleno",
    vehicleName: "Maruti Suzuki Baleno",
    vehicleMake: "Maruti Suzuki",
    vehicleModel: "Baleno",
    vehicleCategory: "hatchback",
    vehicleImage: "/images/cars/baleno.png",
    packageCode: "12-hour",
    pickupLocation: "Undri",
    pickupLocality: "Pune",
    pickupAddress: "Undri, Pune",
    pickupAt: "2026-12-14T10:00:00.000Z",
    returnAt: "2026-12-14T22:00:00.000Z",
    durationMinutes: 720,
    customerName: "Aarav Sharma",
    customerNote: "Security Deposit: Bike (Deposit waived) | Payment: Cash",
    status: "CONFIRMED",
    bucket: "ongoing",
    priceSnapshot: {
      packageCode: "12-hour",
      pricingStatus: "APPROVED",
      amountInr: 1700,
      includedKm: 180,
      extraKmChargeInr: 10,
    },
    createdAt: "2026-12-14T06:00:00.000Z",
    updatedAt: "2026-12-14T07:00:00.000Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    reference: "ZPY-33333333",
    vehicleSlug: "brezza",
    vehicleName: "Maruti Suzuki Brezza",
    vehicleMake: "Maruti Suzuki",
    vehicleModel: "Brezza",
    vehicleCategory: "compact-suv",
    vehicleImage: "/images/cars/brezza.jpeg",
    packageCode: "24-hour",
    pickupLocation: "Khadi Machine Chowk",
    pickupLocality: "Pune",
    pickupAddress: "Khadi Machine Chowk, Pune",
    pickupAt: "2026-11-01T05:00:00.000Z",
    returnAt: "2026-11-02T05:00:00.000Z",
    durationMinutes: 1440,
    customerName: "Aarav Sharma",
    customerNote: "",
    status: "COMPLETED",
    bucket: "completed",
    priceSnapshot: {
      packageCode: "24-hour",
      pricingStatus: "PRICE_ON_REQUEST",
      amountInr: null,
      includedKm: null,
      extraKmChargeInr: null,
    },
    createdAt: "2026-10-28T08:00:00.000Z",
    updatedAt: "2026-11-02T06:00:00.000Z",
  },
  {
    id: "44444444-4444-4444-8444-444444444444",
    reference: "ZPY-44444444",
    vehicleSlug: "xl6",
    vehicleName: "Maruti Suzuki XL6",
    vehicleMake: "Maruti Suzuki",
    vehicleModel: "XL6",
    vehicleCategory: "mpv",
    vehicleImage: "/images/cars/XL6_front_view.png",
    packageCode: "12-hour",
    pickupLocation: "Home Delivery",
    pickupLocality: "Pune",
    pickupAddress: "",
    pickupAt: "2026-10-10T05:00:00.000Z",
    returnAt: "2026-10-10T17:00:00.000Z",
    durationMinutes: 720,
    customerName: "Aarav Sharma",
    customerNote: "",
    status: "CANCELLED",
    bucket: "cancelled",
    priceSnapshot: {
      packageCode: "12-hour",
      pricingStatus: "PENDING",
      amountInr: null,
      includedKm: null,
      extraKmChargeInr: null,
    },
    createdAt: "2026-10-05T08:00:00.000Z",
    updatedAt: "2026-10-06T08:00:00.000Z",
  },
];

describe("customer profile validation", () => {
  it("validates email addresses", () => {
    expect(isValidEmailFormat("driver@zippy.in")).toBe(true);
    expect(isValidEmailFormat("invalid")).toBe(false);
    expect(isValidEmailFormat("no-domain@test")).toBe(false);
  });

  it("validates supported Indian and international mobile numbers", () => {
    expect(isValidMobileFormat("9876543210")).toBe(true);
    expect(isValidMobileFormat("+91 98765 43210")).toBe(true);
    expect(isValidMobileFormat("+1 555 234 5678")).toBe(true);
    expect(isValidMobileFormat("1234567890")).toBe(false);
    expect(isValidMobileFormat("9876")).toBe(false);
  });
});

describe("customer booking helpers", () => {
  it("computes accurate dynamic summary counts", () => {
    expect(computeBookingsSummary(sampleBookings)).toEqual({
      total: 4,
      upcoming: 1,
      ongoing: 1,
      completed: 1,
      cancelled: 1,
    });
  });

  it("filters bookings by bucket and search query", () => {
    expect(filterCustomerBookings(sampleBookings, "all", "")).toHaveLength(4);
    expect(filterCustomerBookings(sampleBookings, "upcoming", "")).toHaveLength(1);
    expect(filterCustomerBookings(sampleBookings, "ongoing", "")).toHaveLength(1);
    expect(filterCustomerBookings(sampleBookings, "completed", "")).toHaveLength(1);
    expect(filterCustomerBookings(sampleBookings, "cancelled", "")).toHaveLength(1);
    expect(filterCustomerBookings(sampleBookings, "all", "ZPY-2222")).toHaveLength(1);
    expect(filterCustomerBookings(sampleBookings, "all", "brezza")).toHaveLength(1);
    expect(filterCustomerBookings(sampleBookings, "all", "nonexistent")).toHaveLength(0);
  });

  it("parses booking notes for deposit, payment status, and coupon", () => {
    const parsed = parseBookingNote(sampleBookings[0]!.customerNote);
    expect(parsed.securityDeposit).toBe("Cash Deposit");
    expect(parsed.paymentStatus).toBe("Booking amount reported paid (UPI)");
    expect(parsed.couponText).toBe("ZIPPY10 (10% OFF)");
  });

  it("formats duration, vehicle category, status labels, and WhatsApp follow-up links", () => {
    expect(formatRentalDuration(720)).toBe("12 hours");
    expect(formatRentalDuration(1440)).toBe("1 day");
    expect(formatVehicleCategory("compact-suv")).toBe("Compact SUV");
    expect(getBookingStatusPresentation("CONFIRMED", "ongoing").label).toBe("Active");
    expect(getBookingStatusPresentation("NEW", "upcoming").label).toBe("Pending");

    const waUrl = buildBookingInquiryWhatsAppUrl(sampleBookings[0]!, "+919921208410");
    expect(waUrl).toContain("https://wa.me/919921208410?text=");
    expect(waUrl).toContain("ZPY-11111111");
  });
});
