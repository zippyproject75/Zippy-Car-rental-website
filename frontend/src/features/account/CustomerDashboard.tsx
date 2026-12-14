"use client";

import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CarFront,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  User,
  XCircle,
} from "lucide-react";
import { useLocale } from "next-intl";
import { useState } from "react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { authApiUrl } from "@/lib/auth-api";
import type {
  AuthenticatedUser,
  CustomerBooking,
  CustomerBookingsResponse,
} from "@/lib/auth-types";
import { cn } from "@/lib/cn";
import {
  computeBookingsSummary,
  getBookingStatusPresentation,
} from "@/lib/customer-bookings";
import { formatDateTime } from "@/lib/formatting";
import { BookingDetailModal } from "./BookingDetailModal";

export function CustomerDashboard({
  user,
  initialBookings,
  initialError,
  whatsappE164,
  phoneDisplay,
  phoneE164,
}: {
  user: AuthenticatedUser;
  initialBookings: CustomerBooking[];
  initialError: string | null;
  whatsappE164: string | null;
  phoneDisplay: string | null;
  phoneE164: string | null;
}) {
  const locale = useLocale() as Locale;
  const [bookings, setBookings] = useState<CustomerBooking[]>(initialBookings);
  const [error, setError] = useState<string | null>(initialError);
  const [loading, setLoading] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<CustomerBooking | null>(null);

  const summary = computeBookingsSummary(bookings);
  const recentBookings = bookings.slice(0, 5);
  const upcomingAndActiveCount = summary.upcoming + summary.ongoing;

  async function retryLoad() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(authApiUrl("/api/account/bookings"), {
        credentials: "include",
        cache: "no-store",
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? `Could not load bookings (${response.status}).`);
      }
      const payload = (await response.json()) as CustomerBookingsResponse;
      setBookings(payload.bookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  }

  const statCards = [
    {
      label: "Total Bookings",
      value: summary.total,
      hint: "All enquiries & bookings",
      icon: CarFront,
      accentClass: "text-accent-ink bg-accent/15 border-accent/35",
    },
    {
      label: "Upcoming Bookings",
      value: upcomingAndActiveCount,
      hint: summary.ongoing > 0 ? `${summary.ongoing} active now` : "Pending & confirmed",
      icon: CalendarClock,
      accentClass: "text-warning bg-warning-surface border-warning/35",
    },
    {
      label: "Completed Bookings",
      value: summary.completed,
      hint: "Finished trips",
      icon: CheckCircle2,
      accentClass: "text-success bg-success-surface border-success/35",
    },
    {
      label: "Cancelled Bookings",
      value: summary.cancelled,
      hint: "Cancelled requests",
      icon: XCircle,
      accentClass: "text-danger bg-danger-surface border-danger/35",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Dynamic Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-card border border-line bg-raised p-5 shadow-raised"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-ink-3">
                    {card.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-ink tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-ink-2">{card.hint}</p>
                </div>
                <div
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-control border",
                    card.accentClass,
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Customer Profile Snapshot */}
      <div className="rounded-card border border-line bg-raised p-5 shadow-raised sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Profile Summary</h2>
            <p className="text-xs text-ink-2">Your authenticated Zippy customer account details.</p>
          </div>
          <Link
            href="/account/profile"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-control border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:bg-muted sm:text-sm"
          >
            <span>Manage Profile</span>
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <User aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
            <div className="min-w-0">
              <dt className="text-xs font-medium text-ink-3">Full Name</dt>
              <dd className="truncate text-sm font-semibold text-ink">
                {user.displayName?.trim() || "Not provided"}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
            <div className="min-w-0">
              <dt className="text-xs font-medium text-ink-3">Mobile Number</dt>
              <dd className="truncate text-sm font-semibold text-ink tabular-nums">
                {user.phone?.trim() || "Not provided"}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
            <div className="min-w-0">
              <dt className="text-xs font-medium text-ink-3">Email Address</dt>
              <dd className="truncate text-sm font-semibold text-ink">{user.email}</dd>
            </div>
          </div>
        </dl>
      </div>

      {/* Recent Bookings Section */}
      <div className="rounded-card border border-line bg-raised p-5 shadow-raised sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Recent Bookings</h2>
            <p className="text-xs text-ink-2">
              Your latest rental enquiries and confirmed bookings.
            </p>
          </div>
          <Link
            href="/account/bookings"
            className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent-ink hover:underline"
          >
            <span>View All Bookings</span>
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-5 flex flex-col gap-3 rounded-control border border-danger/50 bg-danger-surface p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" />
              <p className="text-sm text-ink">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => void retryLoad()}
              disabled={loading}
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-control bg-accent px-4 py-2 text-xs font-bold uppercase text-on-accent hover:bg-accent-hover"
            >
              {loading ? "Loading…" : "Retry"}
            </button>
          </div>
        ) : recentBookings.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent-ink">
              <CarFront aria-hidden className="size-6" />
            </div>
            <h3 className="mt-3 font-display text-lg font-bold text-ink">
              You haven&apos;t made any bookings yet.
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-2">
              Browse our self-drive Maruti Suzuki cars in Pune to check rates and send your first
              rental enquiry.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                href="/cars"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-accent px-5 py-2.5 text-sm font-bold text-on-accent hover:bg-accent-hover"
              >
                <span>Browse Cars</span>
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {recentBookings.map((booking) => {
              const statusMeta = getBookingStatusPresentation(booking.status, booking.bucket);
              const pickupInstant = booking.pickupAt ? new Date(booking.pickupAt) : null;
              const returnInstant = booking.returnAt ? new Date(booking.returnAt) : null;

              return (
                <li
                  key={booking.id}
                  className="flex flex-col gap-4 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-xs font-bold text-ink">
                        {booking.reference}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider",
                          statusMeta.toneClass,
                        )}
                      >
                        <span
                          className={cn("size-1.5 rounded-full", statusMeta.dotClass)}
                          aria-hidden
                        />
                        {statusMeta.label}
                      </span>
                    </div>

                    <p className="font-display text-base font-bold text-ink">
                      {booking.vehicleName ?? "Any available car"}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-2">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock aria-hidden className="size-3.5 text-accent-ink" />
                        {pickupInstant ? formatDateTime(pickupInstant, locale) : "TBD"} →{" "}
                        {returnInstant ? formatDateTime(returnInstant, locale) : "TBD"}
                      </span>
                      <span className="text-ink-3 tabular-nums">
                        Booked {formatDateTime(new Date(booking.createdAt), locale)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedBooking(booking)}
                    className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-control border border-line bg-canvas px-4 py-2 text-xs font-semibold text-ink hover:bg-muted sm:text-sm"
                  >
                    <span>View Details</span>
                    <ArrowRight aria-hidden className="size-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {selectedBooking ? (
        <BookingDetailModal
          booking={selectedBooking}
          user={user}
          whatsappE164={whatsappE164}
          phoneDisplay={phoneDisplay}
          phoneE164={phoneE164}
          onClose={() => setSelectedBooking(null)}
        />
      ) : null}
    </div>
  );
}
