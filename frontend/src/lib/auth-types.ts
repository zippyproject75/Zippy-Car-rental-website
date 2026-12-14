export type UserRole = "SUPER_ADMIN" | "CUSTOMER";

export type AuthenticatedUser = {
  id: string;
  email: string;
  pendingEmail?: string | null;
  displayName: string | null;
  phone: string | null;
  avatarUrl?: string | null;
  createdAt?: string | null;
  authProvider?: string | null;
  role: UserRole;
};

export type BookingStatus =
  | "NEW"
  | "CONTACTED"
  | "AWAITING_CONFIRMATION"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";

export type BookingBucket = "upcoming" | "ongoing" | "completed" | "cancelled";

export type CustomerBookingPriceSnapshot = {
  packageCode: string | null;
  pricingStatus: string | null;
  amountInr: number | null;
  includedKm: number | null;
  extraKmChargeInr: number | null;
};

export type CustomerBooking = {
  id: string;
  reference: string;
  vehicleSlug: string | null;
  vehicleName: string | null;
  vehicleMake: string | null;
  vehicleModel: string | null;
  vehicleCategory: string | null;
  vehicleImage: string | null;
  packageCode: string | null;
  pickupLocation: string | null;
  pickupLocality: string | null;
  pickupAddress: string | null;
  pickupAt: string | null;
  returnAt: string | null;
  durationMinutes: number | null;
  customerName: string | null;
  customerNote: string;
  status: BookingStatus;
  bucket: BookingBucket;
  priceSnapshot: CustomerBookingPriceSnapshot;
  createdAt: string;
  updatedAt: string;
};

export type CustomerBookingsSummary = {
  total: number;
  upcoming: number;
  ongoing: number;
  completed: number;
  cancelled: number;
};

export type CustomerBookingsResponse = {
  bookings: CustomerBooking[];
  summary: CustomerBookingsSummary;
};

export type AdminActivityEntry = {
  id: string;
  action: string;
  subjectType: string | null;
  subjectId: string | null;
  summary: Record<string, unknown>;
  requestMetadata: Record<string, unknown>;
  createdAt: string | Date;
  actorEmail: string | null;
};
