import type {
  BookingBucket,
  BookingStatus,
  CustomerBooking,
  CustomerBookingsSummary,
} from "@/lib/auth-types";

export type BookingFilterKey = "all" | BookingBucket;

export type ParsedBookingNote = {
  securityDeposit: string | null;
  paymentMethod: string | null;
  paymentStatus: string;
  couponText: string | null;
  otherNotes: string[];
};

const CATEGORY_LABELS: Record<string, string> = {
  "compact-suv": "Compact SUV",
  hatchback: "Hatchback",
  mpv: "MPV",
  suv: "SUV",
  sedan: "Sedan",
};

export function formatVehicleCategory(category: string | null): string {
  if (!category) return "Self-drive";
  return CATEGORY_LABELS[category] ?? category.replaceAll("-", " ");
}

export function formatPackageLabel(packageCode: string | null): string {
  if (!packageCode) return "Standard rental";
  if (packageCode === "12-hour") return "12-Hour Package";
  if (packageCode === "24-hour") return "24-Hour Package";
  if (packageCode === "hourly") return "Hourly Package";
  return packageCode;
}

export function formatRentalDuration(minutes: number | null): string {
  if (!minutes || minutes <= 0) return "To be confirmed";
  const days = Math.floor(minutes / 1440);
  const remAfterDays = minutes % 1440;
  const hours = Math.floor(remAfterDays / 60);
  const mins = remAfterDays % 60;
  const parts: string[] = [];
  if (days > 0) parts.push(`${days} ${days === 1 ? "day" : "days"}`);
  if (hours > 0) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (mins > 0 || parts.length === 0) parts.push(`${mins} ${mins === 1 ? "min" : "mins"}`);
  return parts.join(", ");
}

export function parseBookingNote(note: string): ParsedBookingNote {
  const result: ParsedBookingNote = {
    securityDeposit: null,
    paymentMethod: null,
    paymentStatus: "Payable at pickup / to confirm",
    couponText: null,
    otherNotes: [],
  };

  if (!note.trim()) return result;

  const segments = note
    .split("|")
    .map((part) => part.trim())
    .filter(Boolean);

  for (const segment of segments) {
    if (segment.toLowerCase().startsWith("security deposit:")) {
      result.securityDeposit = segment.slice("security deposit:".length).trim() || null;
    } else if (segment.toLowerCase().startsWith("payment:")) {
      const value = segment.slice("payment:".length).trim();
      result.paymentMethod = value || null;
      if (/marked as paid/i.test(value)) {
        result.paymentStatus = "Booking amount reported paid (UPI)";
      } else if (/upi/i.test(value)) {
        result.paymentStatus = "UPI booking advance (remaining at pickup)";
      } else if (/cash/i.test(value)) {
        result.paymentStatus = "Cash at pickup";
      }
    } else if (segment.toLowerCase().startsWith("coupon:")) {
      result.couponText = segment.slice("coupon:".length).trim() || null;
    } else {
      result.otherNotes.push(segment);
    }
  }

  return result;
}

export type StatusPresentation = {
  label: string;
  toneClass: string;
  dotClass: string;
  description: string;
};

export function getBookingStatusPresentation(
  status: BookingStatus,
  bucket: BookingBucket,
): StatusPresentation {
  if (bucket === "ongoing" && status === "CONFIRMED") {
    return {
      label: "Active",
      toneClass: "border-success/40 bg-success-surface text-success",
      dotClass: "bg-success",
      description: "Your rental is currently active.",
    };
  }

  switch (status) {
    case "NEW":
      return {
        label: "Pending",
        toneClass: "border-warning/40 bg-warning-surface text-warning",
        dotClass: "bg-warning",
        description: "Submitted and awaiting review from Zippy Car Rental.",
      };
    case "CONTACTED":
      return {
        label: "In Review",
        toneClass: "border-accent/45 bg-accent/15 text-accent-ink",
        dotClass: "bg-accent",
        description: "Zippy has reached out regarding availability and details.",
      };
    case "AWAITING_CONFIRMATION":
      return {
        label: "Awaiting Confirmation",
        toneClass: "border-warning/40 bg-warning-surface text-warning",
        dotClass: "bg-warning",
        description: "Final schedule and confirmation are pending with Zippy.",
      };
    case "CONFIRMED":
      return {
        label: "Confirmed",
        toneClass: "border-success/40 bg-success-surface text-success",
        dotClass: "bg-success",
        description: "Confirmed by Zippy Car Rental for your scheduled pickup.",
      };
    case "COMPLETED":
      return {
        label: "Completed",
        toneClass: "border-line-strong bg-muted text-ink-2",
        dotClass: "bg-ink-3",
        description: "Rental trip completed.",
      };
    case "CANCELLED":
      return {
        label: "Cancelled",
        toneClass: "border-danger/40 bg-danger-surface text-danger",
        dotClass: "bg-danger",
        description: "This booking enquiry was cancelled.",
      };
  }
}

export function filterCustomerBookings(
  bookings: readonly CustomerBooking[],
  filter: BookingFilterKey,
  searchQuery: string,
): CustomerBooking[] {
  const q = searchQuery.trim().toLowerCase();
  return bookings.filter((booking) => {
    if (filter !== "all" && booking.bucket !== filter) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      booking.reference,
      booking.id,
      booking.vehicleName ?? "",
      booking.vehicleSlug ?? "",
      booking.pickupLocation ?? "",
      booking.status,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function computeBookingsSummary(
  bookings: readonly CustomerBooking[],
): CustomerBookingsSummary {
  return {
    total: bookings.length,
    upcoming: bookings.filter((b) => b.bucket === "upcoming").length,
    ongoing: bookings.filter((b) => b.bucket === "ongoing").length,
    completed: bookings.filter((b) => b.bucket === "completed").length,
    cancelled: bookings.filter((b) => b.bucket === "cancelled").length,
  };
}

export function isValidEmailFormat(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function isValidMobileFormat(phone: string): boolean {
  const trimmed = phone.trim();
  if (!trimmed) return false;
  if (!/^\+?[0-9\s()-]{10,30}$/.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("+")) {
    if (trimmed.startsWith("+91")) {
      return /^[6-9]\d{9}$/.test(digits.slice(2));
    }
    return digits.length >= 10 && digits.length <= 15 && !/^0+$/.test(digits);
  }
  if (digits.length === 10) return /^[6-9]\d{9}$/.test(digits);
  if (digits.length === 12 && digits.startsWith("91")) {
    return /^[6-9]\d{9}$/.test(digits.slice(2));
  }
  return false;
}

export function buildBookingInquiryWhatsAppUrl(
  booking: CustomerBooking,
  whatsappE164: string,
): string {
  const digits = whatsappE164.replace(/\D/g, "");
  const message = [
    `Hello Zippy Car Rental, I have a question about my booking reference ${booking.reference}.`,
    `Vehicle: ${booking.vehicleName ?? "Any available car"}`,
    `Pickup location: ${booking.pickupLocation ?? "To be confirmed"}`,
    `Status: ${booking.status.replaceAll("_", " ")}`,
    "Please help me with an update or change request.",
  ].join("\n");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
