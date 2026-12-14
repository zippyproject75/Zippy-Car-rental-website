"use client";

import {
  Calendar,
  CarFront,
  CheckCircle2,
  Clock,
  CreditCard,
  Info,
  MapPin,
  MessageCircle,
  Phone,
  Shield,
  Tag,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { authApiUrl } from "@/lib/auth-api";
import type { AuthenticatedUser, CustomerBooking } from "@/lib/auth-types";
import { cn } from "@/lib/cn";
import {
  buildBookingInquiryWhatsAppUrl,
  formatPackageLabel,
  formatRentalDuration,
  formatVehicleCategory,
  getBookingStatusPresentation,
  parseBookingNote,
} from "@/lib/customer-bookings";
import { formatDateTime, formatInr } from "@/lib/formatting";

export function BookingDetailModal({
  booking: initialBooking,
  user,
  whatsappE164,
  phoneDisplay,
  phoneE164,
  onClose,
}: {
  booking: CustomerBooking;
  user: AuthenticatedUser;
  whatsappE164: string | null;
  phoneDisplay: string | null;
  phoneE164: string | null;
  onClose: () => void;
}) {
  const locale = useLocale() as Locale;
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [booking, setBooking] = useState<CustomerBooking>(initialBooking);
  const [refreshing, setRefreshing] = useState(true);
  const [detailError, setDetailError] = useState("");

  useEffect(() => {
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    async function refreshDetail() {
      setRefreshing(true);
      setDetailError("");
      try {
        const response = await fetch(
          authApiUrl(`/api/account/bookings/${encodeURIComponent(initialBooking.id)}`),
          { credentials: "include", cache: "no-store" },
        );
        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(payload?.error ?? "Could not verify latest booking details.");
        }
        const payload = (await response.json()) as { booking: CustomerBooking };
        if (active && payload.booking) {
          setBooking(payload.booking);
        }
      } catch (err) {
        if (active) {
          setDetailError(
            err instanceof Error ? err.message : "Could not refresh latest booking details.",
          );
        }
      } finally {
        if (active) setRefreshing(false);
      }
    }
    void refreshDetail();
    return () => {
      active = false;
    };
  }, [initialBooking.id]);

  const statusMeta = getBookingStatusPresentation(booking.status, booking.bucket);
  const noteInfo = parseBookingNote(booking.customerNote);
  const pickupInstant = booking.pickupAt ? new Date(booking.pickupAt) : null;
  const returnInstant = booking.returnAt ? new Date(booking.returnAt) : null;
  const createdInstant = new Date(booking.createdAt);
  const amountText =
    booking.priceSnapshot.amountInr !== null
      ? formatInr(booking.priceSnapshot.amountInr, locale)
      : "Price on request";
  const whatsappUrl = whatsappE164
    ? buildBookingInquiryWhatsAppUrl(booking, whatsappE164)
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-detail-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-card border border-line bg-raised shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-raised/95 px-5 py-4 backdrop-blur-sm sm:px-6">
          <div>
            <p className="eyebrow">Booking Reference · {booking.reference}</p>
            <h2
              id="booking-detail-title"
              className="mt-1 font-display text-xl font-bold text-ink sm:text-2xl"
            >
              {booking.vehicleName ?? "Any available vehicle"}
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close booking details"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-control border border-line bg-canvas text-ink hover:bg-muted"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {detailError ? (
            <p className="rounded-control border border-warning/40 bg-warning-surface p-3 text-xs text-warning">
              {detailError} Showing cached record.
            </p>
          ) : null}

          {/* Status & Overview Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-canvas p-4">
            <div className="space-y-1">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider",
                  statusMeta.toneClass,
                )}
              >
                <span className={cn("size-2 rounded-full", statusMeta.dotClass)} aria-hidden />
                {statusMeta.label}
              </span>
              <p className="text-xs text-ink-2">{statusMeta.description}</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs font-medium text-ink-3">Booked on</p>
              <p className="text-sm font-semibold text-ink tabular-nums">
                {formatDateTime(createdInstant, locale)}
              </p>
              {refreshing ? (
                <p className="mt-0.5 text-[11px] text-ink-3">Syncing latest status…</p>
              ) : null}
            </div>
          </div>

          {/* Vehicle Card */}
          <div className="flex flex-col gap-4 rounded-card border border-line bg-canvas p-4 sm:flex-row sm:items-center">
            <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-control border border-line bg-sunken sm:w-40">
              {booking.vehicleImage ? (
                <Image
                  src={booking.vehicleImage}
                  alt={booking.vehicleName ?? "Vehicle photo"}
                  fill
                  unoptimized
                  sizes="160px"
                  className="object-contain p-1"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-ink-3">
                  <CarFront aria-hidden className="size-8" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
                {formatVehicleCategory(booking.vehicleCategory)}
              </p>
              <h3 className="font-display text-lg font-bold text-ink">
                {booking.vehicleName ?? "Any available car"}
              </h3>
              <p className="text-xs text-ink-2">
                Package: <span className="font-semibold text-ink">{formatPackageLabel(booking.packageCode)}</span>
              </p>
              <p className="text-xs text-ink-3">
                Booking ID: <span className="font-mono text-ink-2">{booking.id}</span>
              </p>
            </div>
          </div>

          {/* Pickup & Return Schedule */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-card border border-line bg-canvas p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-ink">
                <Calendar aria-hidden className="size-4" />
                <span>Pickup Schedule</span>
              </div>
              <p className="text-sm font-semibold text-ink tabular-nums">
                {pickupInstant ? formatDateTime(pickupInstant, locale) : "To be confirmed"}
              </p>
              <div className="flex items-start gap-2 pt-1 text-xs text-ink-2">
                <MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0 text-accent-ink" />
                <div>
                  <p className="font-semibold text-ink">
                    {booking.pickupLocation ?? "Location to be confirmed"}
                  </p>
                  {booking.pickupAddress || booking.pickupLocality ? (
                    <p className="text-ink-3">
                      {[booking.pickupAddress, booking.pickupLocality].filter(Boolean).join(", ")}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="rounded-card border border-line bg-canvas p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-ink">
                <Clock aria-hidden className="size-4" />
                <span>Return &amp; Duration</span>
              </div>
              <p className="text-sm font-semibold text-ink tabular-nums">
                {returnInstant ? formatDateTime(returnInstant, locale) : "To be confirmed"}
              </p>
              <p className="text-xs text-ink-2">
                Total duration:{" "}
                <span className="font-semibold text-ink">
                  {formatRentalDuration(booking.durationMinutes)}
                </span>
              </p>
              <p className="text-xs text-ink-3">
                Drop-off: Same as pickup location
              </p>
            </div>
          </div>

          {/* Pricing & Payment Breakdown */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-card border border-line bg-canvas p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-ink">
                <Tag aria-hidden className="size-4" />
                <span>Pricing Breakdown</span>
              </div>
              <dl className="space-y-1.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-ink-2">Package rate</dt>
                  <dd className="font-bold text-ink tabular-nums">{amountText}</dd>
                </div>
                {booking.priceSnapshot.includedKm !== null ? (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <dt className="text-ink-3">Included kilometres</dt>
                    <dd className="font-medium text-ink tabular-nums">
                      {booking.priceSnapshot.includedKm} km
                    </dd>
                  </div>
                ) : null}
                {booking.priceSnapshot.extraKmChargeInr !== null ? (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <dt className="text-ink-3">Extra km rate</dt>
                    <dd className="font-medium text-ink tabular-nums">
                      {formatInr(booking.priceSnapshot.extraKmChargeInr, locale)}/km
                    </dd>
                  </div>
                ) : null}
                {noteInfo.couponText ? (
                  <div className="flex items-center justify-between gap-2 text-xs text-success">
                    <dt>Coupon applied</dt>
                    <dd className="font-semibold">{noteInfo.couponText}</dd>
                  </div>
                ) : null}
                {noteInfo.securityDeposit ? (
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <dt className="text-ink-3">Security deposit</dt>
                    <dd className="font-medium text-ink">{noteInfo.securityDeposit}</dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div className="rounded-card border border-line bg-canvas p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent-ink">
                <CreditCard aria-hidden className="size-4" />
                <span>Payment &amp; Customer</span>
              </div>
              <dl className="space-y-1.5 text-xs">
                <div>
                  <dt className="text-ink-3">Payment status</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{noteInfo.paymentStatus}</dd>
                </div>
                {noteInfo.paymentMethod ? (
                  <div>
                    <dt className="text-ink-3">Selected method</dt>
                    <dd className="mt-0.5 text-ink-2">{noteInfo.paymentMethod}</dd>
                  </div>
                ) : null}
                <div className="border-t border-line/70 pt-2">
                  <dt className="flex items-center gap-1.5 text-ink-3">
                    <User aria-hidden className="size-3.5" />
                    <span>Customer details</span>
                  </dt>
                  <dd className="mt-1 font-semibold text-ink">
                    {booking.customerName || user.displayName || "Customer"}
                  </dd>
                  <dd className="text-ink-2">{user.email}</dd>
                  {user.phone ? <dd className="text-ink-2">{user.phone}</dd> : null}
                </div>
              </dl>
            </div>
          </div>

          {noteInfo.otherNotes.length > 0 ? (
            <div className="rounded-control border border-line bg-canvas p-4 text-xs text-ink-2">
              <p className="font-bold uppercase tracking-wider text-ink-3">Additional Notes</p>
              <p className="mt-1">{noteInfo.otherNotes.join(" · ")}</p>
            </div>
          ) : null}

          {/* Honest Cancellation Policy Guidance */}
          {booking.status !== "COMPLETED" && booking.status !== "CANCELLED" ? (
            <div className="rounded-card border border-line bg-muted/40 p-4 space-y-3">
              <div className="flex items-start gap-2.5">
                <Shield aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
                <div className="space-y-1 text-xs text-ink-2">
                  <p className="font-bold text-ink">Need to modify or cancel this booking?</p>
                  <p>
                    Self-serve online cancellation is not currently enabled on Zippy Car Rental.
                    Please contact Zippy directly with your booking reference{" "}
                    <span className="font-semibold text-ink">{booking.reference}</span> to
                    request schedule changes or cancellation.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-control bg-[#25D366] px-4 py-2 text-xs font-bold uppercase tracking-wide text-white hover:bg-[#20bd5a]"
                  >
                    <MessageCircle aria-hidden className="size-4" />
                    <span>Message on WhatsApp</span>
                  </a>
                ) : null}
                {phoneE164 && phoneDisplay ? (
                  <a
                    href={`tel:${phoneE164}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-control border border-line bg-raised px-4 py-2 text-xs font-bold uppercase tracking-wide text-ink hover:bg-muted"
                  >
                    <Phone aria-hidden className="size-4 text-accent-ink" />
                    <span>Call {phoneDisplay}</span>
                  </a>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-control border border-line bg-canvas p-3 text-xs text-ink-2">
              {booking.status === "COMPLETED" ? (
                <CheckCircle2 aria-hidden className="size-4 text-success" />
              ) : (
                <Info aria-hidden className="size-4 text-ink-3" />
              )}
              <span>
                {booking.status === "COMPLETED"
                  ? "Thank you for driving with Zippy Car Rental."
                  : "This booking enquiry is closed."}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
