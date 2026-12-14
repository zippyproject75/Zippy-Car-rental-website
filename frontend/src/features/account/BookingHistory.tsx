"use client";

import {
  AlertCircle,
  Calendar,
  CarFront,
  ChevronRight,
  Clock,
  CreditCard,
  MapPin,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import Image from "next/image";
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
  filterCustomerBookings,
  formatPackageLabel,
  formatRentalDuration,
  formatVehicleCategory,
  getBookingStatusPresentation,
  parseBookingNote,
  type BookingFilterKey,
} from "@/lib/customer-bookings";
import { formatDateTime, formatInr } from "@/lib/formatting";
import { BookingDetailModal } from "./BookingDetailModal";

const FILTER_TABS: { key: BookingFilterKey; label: string }[] = [
  { key: "all", label: "All Bookings" },
  { key: "upcoming", label: "Upcoming" },
  { key: "ongoing", label: "Ongoing" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

export function BookingHistory({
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
  const [filter, setFilter] = useState<BookingFilterKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBooking, setSelectedBooking] = useState<CustomerBooking | null>(null);

  const summary = computeBookingsSummary(bookings);
  const filteredBookings = filterCustomerBookings(bookings, filter, searchQuery);

  async function refreshBookings() {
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
      setError(err instanceof Error ? err.message : "Could not load your booking history.");
    } finally {
      setLoading(false);
    }
  }

  function countForTab(key: BookingFilterKey): number {
    if (key === "all") return summary.total;
    return summary[key];
  }

  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="rounded-card border border-line bg-raised p-4 shadow-raised sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div role="tablist" aria-label="Filter bookings by status" className="flex flex-wrap gap-2">
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.key;
              const count = countForTab(tab.key);
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 rounded-control border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm",
                    active
                      ? "border-accent bg-accent text-on-accent"
                      : "border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink",
                  )}
                >
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
                      active ? "bg-on-accent/15 text-on-accent" : "bg-muted text-ink-3",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-64">
              <Search
                aria-hidden
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-3"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search ID or vehicle…"
                aria-label="Search bookings by booking reference or vehicle name"
                className="min-h-10 w-full rounded-control border border-line bg-canvas py-2 pr-9 pl-9 text-sm text-ink placeholder:text-ink-3 outline-none focus-visible:ring-2 focus-visible:ring-focus"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-ink-3 hover:text-ink"
                >
                  <X aria-hidden className="size-3.5" />
                </button>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => void refreshBookings()}
              disabled={loading}
              aria-label="Refresh booking history"
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-control border border-line bg-canvas px-3 text-ink-2 hover:bg-muted hover:text-ink disabled:opacity-50"
            >
              <RefreshCw aria-hidden className={cn("size-4", loading && "animate-spin")} />
            </button>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-card border border-danger/50 bg-danger-surface p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" />
            <div>
              <p className="text-sm font-bold text-ink">Unable to load booking history</p>
              <p className="mt-1 text-xs text-ink-2">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refreshBookings()}
            disabled={loading}
            className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-control bg-accent px-4 py-2 text-xs font-bold uppercase tracking-wide text-on-accent hover:bg-accent-hover"
          >
            {loading ? "Retrying…" : "Try Again"}
          </button>
        </div>
      ) : null}

      {/* Loading Skeleton */}
      {loading && bookings.length === 0 ? (
        <div className="space-y-4" aria-busy="true">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-44 animate-pulse rounded-card border border-line bg-raised p-5"
            />
          ))}
        </div>
      ) : null}

      {/* Empty State — No bookings at all */}
      {!loading && !error && bookings.length === 0 ? (
        <div className="rounded-card border border-line bg-raised p-8 text-center shadow-raised sm:p-12">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent-ink">
            <CarFront aria-hidden className="size-7" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-ink">
            You haven&apos;t made any bookings yet.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-2">
            Explore our well-maintained Maruti Suzuki fleet in Pune and submit an enquiry to get
            started.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/cars"
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-accent px-5 py-2.5 text-sm font-bold text-on-accent hover:bg-accent-hover"
            >
              Browse Cars
            </Link>
            <Link
              href="/book"
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-muted"
            >
              Start Rental Enquiry
            </Link>
          </div>
        </div>
      ) : null}

      {/* Filtered Empty State */}
      {!loading && bookings.length > 0 && filteredBookings.length === 0 ? (
        <div className="rounded-card border border-line bg-raised p-8 text-center shadow-raised">
          <p className="text-base font-semibold text-ink">
            No bookings match your current filter or search.
          </p>
          <p className="mt-1 text-sm text-ink-2">
            Try switching the status tab or clearing your search query.
          </p>
          <button
            type="button"
            onClick={() => {
              setFilter("all");
              setSearchQuery("");
            }}
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-canvas px-4 py-2 text-sm font-semibold text-ink hover:bg-muted"
          >
            Reset filters
          </button>
        </div>
      ) : null}

      {/* Booking Cards */}
      {filteredBookings.length > 0 ? (
        <ul className="space-y-4">
          {filteredBookings.map((booking) => {
            const statusMeta = getBookingStatusPresentation(booking.status, booking.bucket);
            const noteInfo = parseBookingNote(booking.customerNote);
            const pickupInstant = booking.pickupAt ? new Date(booking.pickupAt) : null;
            const returnInstant = booking.returnAt ? new Date(booking.returnAt) : null;
            const amountText =
              booking.priceSnapshot.amountInr !== null
                ? formatInr(booking.priceSnapshot.amountInr, locale)
                : "Price on request";

            return (
              <li
                key={booking.id}
                className="rounded-card border border-line bg-raised p-4 shadow-raised transition-colors hover:border-line-strong sm:p-6"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    {/* Vehicle Thumbnail */}
                    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-control border border-line bg-sunken sm:w-40">
                      {booking.vehicleImage ? (
                        <Image
                          src={booking.vehicleImage}
                          alt={booking.vehicleName ?? "Vehicle image"}
                          fill
                          unoptimized
                          sizes="(min-width: 640px) 160px, 100vw"
                          className="object-contain p-1.5"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-ink-3">
                          <CarFront aria-hidden className="size-8" />
                        </div>
                      )}
                    </div>

                    {/* Core Booking Metadata */}
                    <div className="min-w-0 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-control border border-line bg-canvas px-2.5 py-0.5 font-mono text-xs font-bold text-ink">
                          {booking.reference}
                        </span>
                        <span className="text-xs font-semibold uppercase tracking-wider text-accent-ink">
                          {formatVehicleCategory(booking.vehicleCategory)}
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

                      <div>
                        <h2 className="font-display text-lg font-bold text-ink sm:text-xl">
                          {booking.vehicleName ?? "Any available car"}
                        </h2>
                        <p className="text-xs text-ink-3">
                          {formatPackageLabel(booking.packageCode)} · Booked{" "}
                          {formatDateTime(new Date(booking.createdAt), locale)}
                        </p>
                      </div>

                      <div className="grid gap-x-6 gap-y-2 text-xs text-ink-2 sm:grid-cols-2">
                        <div className="flex items-start gap-2">
                          <MapPin aria-hidden className="mt-0.5 size-3.5 shrink-0 text-accent-ink" />
                          <span>
                            <strong className="font-semibold text-ink">Pickup:</strong>{" "}
                            {booking.pickupLocation ?? "To be confirmed"}
                            {booking.pickupLocality ? ` (${booking.pickupLocality})` : ""}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Clock aria-hidden className="mt-0.5 size-3.5 shrink-0 text-accent-ink" />
                          <span>
                            <strong className="font-semibold text-ink">Duration:</strong>{" "}
                            {formatRentalDuration(booking.durationMinutes)}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Calendar
                            aria-hidden
                            className="mt-0.5 size-3.5 shrink-0 text-accent-ink"
                          />
                          <span className="tabular-nums">
                            <strong className="font-semibold text-ink">From:</strong>{" "}
                            {pickupInstant ? formatDateTime(pickupInstant, locale) : "TBD"}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <Calendar
                            aria-hidden
                            className="mt-0.5 size-3.5 shrink-0 text-accent-ink"
                          />
                          <span className="tabular-nums">
                            <strong className="font-semibold text-ink">Return:</strong>{" "}
                            {returnInstant ? formatDateTime(returnInstant, locale) : "TBD"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Amount, Payment Status & Action */}
                  <div className="flex flex-col justify-between gap-3 border-t border-line/70 pt-4 sm:flex-row sm:items-center lg:min-w-52 lg:flex-col lg:items-end lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                    <div className="space-y-1 lg:text-right">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-ink-3">
                        Total Amount
                      </p>
                      <p className="font-display text-xl font-bold text-ink tabular-nums">
                        {amountText}
                      </p>
                      <p className="inline-flex items-center gap-1.5 text-xs text-ink-2">
                        <CreditCard aria-hidden className="size-3.5 text-accent-ink" />
                        <span>{noteInfo.paymentStatus}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-control bg-accent px-4 py-2 text-sm font-bold text-on-accent transition-colors hover:bg-accent-hover"
                    >
                      <span>View Details</span>
                      <ChevronRight aria-hidden className="size-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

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
