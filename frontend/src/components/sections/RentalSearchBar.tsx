"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronDown,
  Clock,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { site } from "@/data/site";
import { bookingRules } from "@/data/booking";
import {
  timeSlots,
  requestDateBounds,
  validateRequest,
} from "@/lib/dates";
import { formatDateKey } from "@/lib/formatting";
import { cn } from "@/lib/cn";
import type { RequestField, RequestErrorCode } from "@/types/booking";

function CalendarLoading() {
  const t = useTranslations("SearchBar");
  return (
    <p className="grid h-72 place-items-center text-sm text-ink-3">
      {t("loadingCalendar")}
    </p>
  );
}

const Calendar = dynamic(() => import("@/features/booking/Calendar"), {
  ssr: false,
  loading: () => <CalendarLoading />,
});

function errorMessageKey(
  code: RequestErrorCode | undefined,
):
  | "required"
  | "pickupInPast"
  | "pickupTooSoon"
  | "returnNotAfterPickup"
  | "durationTooShort"
  | "invalidValue" {
  switch (code) {
    case "required":
      return "required";
    case "pickupInPast":
      return "pickupInPast";
    case "pickupTooSoon":
      return "pickupTooSoon";
    case "returnNotAfterPickup":
      return "returnNotAfterPickup";
    case "durationTooShort":
      return "durationTooShort";
    default:
      return "invalidValue";
  }
}

function DateButton({
  id,
  value,
  first,
  last,
  locale,
  onChange,
}: {
  id: string;
  value: string;
  first: string;
  last: string;
  locale: Locale;
  onChange: (key: string) => void;
}) {
  const t = useTranslations("SearchBar");
  const tc = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const display = value ? formatDateKey(value, locale) : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <div className="flex-1 min-w-0">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        onClick={() => setOpen(true)}
        className="w-full flex items-center text-left text-sm sm:text-[0.9375rem] font-medium text-ink hover:text-ink-2 transition-colors focus:outline-none truncate"
      >
        <span className={cn("truncate tabular-nums", display ? "text-ink" : "text-ink-2")}>
          {display ?? t("chooseDate")}
        </span>
      </button>

      <dialog
        ref={dialogRef}
        onClose={() => {
          setOpen(false);
          triggerRef.current?.focus();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        className="m-auto w-full max-w-[min(28rem,calc(100vw-2rem))] rounded-2xl border border-line bg-muted p-0 text-ink shadow-2xl max-sm:mb-0 max-sm:max-w-full max-sm:rounded-b-none"
      >
        <div className="p-5">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 className="font-bold text-base text-ink">{t("selectDateTitle")}</h2>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex size-9 items-center justify-center rounded-lg hover:bg-sunken transition-colors"
            >
              <X aria-hidden className="size-4" />
              <span className="sr-only">{tc("close")}</span>
            </button>
          </div>
          {open ? (
            <Calendar
              value={value || null}
              first={first}
              last={last}
              locale={locale}
              labels={{
                next: t("nextMonth"),
                previous: t("previousMonth"),
                today: t("today"),
                selected: t("selectedDay"),
              }}
              onSelect={(key) => {
                onChange(key);
                setOpen(false);
              }}
            />
          ) : null}
        </div>
      </dialog>
    </div>
  );
}

function FieldErr({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-danger text-xs mt-1.5">{msg}</p>;
}

const LOCATION_KEYS = [
  "khadi-machine-chowk",
  "ganga-dham",
  "undri",
  "doorstep-delivery",
] as const;

export function RentalSearchBar() {
  const locale = useLocale() as Locale;
  const t = useTranslations("SearchBar");
  const router = useRouter();
  const [now] = useState(() => new Date());
  const { first, last } = requestDateBounds(now, bookingRules);
  const slots = timeSlots(bookingRules.slotMinutes);

  const [locationId, setLocationId] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [returnTime, setReturnTime] = useState("");
  const [dropOpen, setDropOpen] = useState(false);

  const [locationErr, setLocationErr] = useState<string | undefined>();
  const [pickupDateErr, setPickupDateErr] = useState<string | undefined>();
  const [pickupTimeErr, setPickupTimeErr] = useState<string | undefined>();
  const [returnDateErr, setReturnDateErr] = useState<string | undefined>();
  const [returnTimeErr, setReturnTimeErr] = useState<string | undefined>();

  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dropOpen) return;
    function handleOutside(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setDropOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [dropOpen]);

  function handleFindCars() {
    setLocationErr(undefined);
    setPickupDateErr(undefined);
    setPickupTimeErr(undefined);
    setReturnDateErr(undefined);
    setReturnTimeErr(undefined);

    let hasError = false;

    if (!locationId) {
      setLocationErr(t("chooseLocationErr"));
      hasError = true;
    }

    const result = validateRequest(
      { pickupDate, pickupTime, returnDate, returnTime },
      now,
      bookingRules,
    );

    if (!result.ok) {
      hasError = true;
      const { errors } = result;
      const fieldMap: Record<RequestField, (msg: string) => void> = {
        pickupDate: setPickupDateErr,
        pickupTime: setPickupTimeErr,
        returnDate: setReturnDateErr,
        returnTime: setReturnTimeErr,
      };
      for (const [field, code] of Object.entries(errors) as [RequestField, RequestErrorCode][]) {
        fieldMap[field]?.(t(errorMessageKey(code)));
      }
    }

    if (hasError) return;

    try {
      sessionStorage.setItem(
        "zippy_search",
        JSON.stringify({ branchId: locationId, pickupDate, pickupTime, returnDate, returnTime }),
      );
    } catch {
      // sessionStorage may be unavailable
    }

    router.push("/cars");
  }

  const locationOptions: { id: (typeof LOCATION_KEYS)[number]; label: string }[] = [
    ...site.branches.map((branch) => ({
      id: branch.id as (typeof LOCATION_KEYS)[number],
      label: t(`locations.${branch.id}` as "locations.undri"),
    })),
    {
      id: "doorstep-delivery",
      label: t("locations.doorstep-delivery"),
    },
  ];

  const selectedLocationLabel = locationId
    ? locationOptions.find((item) => item.id === locationId)?.label ?? null
    : null;

  return (
    <section
      aria-label={t("sectionLabel")}
      className="relative z-20 bg-sunken py-4 sm:py-5 border-y border-line"
    >
      <div className="container-site">
        <div className="bg-raised border border-line rounded-2xl p-3 sm:p-4 shadow-2xl dark:shadow-raised">
          <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1.1fr_1.1fr_auto] gap-2.5 sm:gap-3 items-stretch">
            {/* ── FIELD 1: PICKUP LOCATION ── */}
            <div
              className={cn(
                "relative flex flex-col justify-between rounded-xl bg-muted border transition-all p-3 min-h-[4.5rem]",
                locationErr ? "border-danger" : "border-line hover:border-line-strong",
              )}
            >
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold tracking-[0.1em] uppercase text-accent-ink dark:text-accent">
                <MapPin aria-hidden className="size-3.5 shrink-0 text-accent-ink dark:text-accent" />
                <span>{t("pickupLocation")}</span>
              </div>
              <div ref={dropRef} className="relative mt-1">
                <button
                  type="button"
                  onClick={() => setDropOpen((v) => !v)}
                  className="w-full flex items-center justify-between gap-2 text-left focus:outline-none"
                  aria-haspopup="listbox"
                  aria-expanded={dropOpen}
                >
                  <span
                    className={cn(
                      "text-sm sm:text-[0.9375rem] font-medium truncate",
                      selectedLocationLabel ? "text-ink font-semibold" : "text-ink-2",
                    )}
                  >
                    {selectedLocationLabel ?? t("chooseLocation")}
                  </span>
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "size-4 shrink-0 text-ink-3 transition-transform",
                      dropOpen && "rotate-180",
                    )}
                  />
                </button>

                {dropOpen && (
                  <ul
                    role="listbox"
                    className="absolute left-0 right-0 top-full mt-2.5 z-50 bg-muted border border-line rounded-xl shadow-2xl overflow-hidden py-1"
                  >
                    {locationOptions.map((item) => (
                      <li
                        key={item.id}
                        role="option"
                        aria-selected={item.id === locationId}
                        className={cn(
                          "px-4 py-2.5 text-sm cursor-pointer transition-colors flex items-center justify-between gap-2",
                          item.id === locationId
                            ? "bg-accent/15 text-accent font-semibold"
                            : "text-ink hover:bg-sunken",
                        )}
                        onClick={() => {
                          setLocationId(item.id);
                          setLocationErr(undefined);
                          setDropOpen(false);
                        }}
                      >
                        <span className="truncate">{item.label}</span>
                        {item.id === locationId && (
                          <span className="text-xs text-accent shrink-0">{t("selected")}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <FieldErr msg={locationErr} />
            </div>

            {/* ── FIELD 2: PICKUP DATE & TIME ── */}
            <div
              className={cn(
                "flex flex-col justify-between rounded-xl bg-muted border transition-all p-3 min-h-[4.5rem]",
                pickupDateErr || pickupTimeErr
                  ? "border-danger"
                  : "border-line hover:border-line-strong",
              )}
            >
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold tracking-[0.1em] uppercase text-accent-ink dark:text-accent">
                <CalendarDays aria-hidden className="size-3.5 shrink-0 text-accent-ink dark:text-accent" />
                <span>{t("pickupDateTime")}</span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <DateButton
                  id="pickup-date"
                  value={pickupDate}
                  first={first}
                  last={last}
                  locale={locale}
                  onChange={(k) => {
                    setPickupDate(k);
                    setPickupDateErr(undefined);
                  }}
                />
                <span className="text-ink-3/30 select-none" aria-hidden>
                  |
                </span>
                <div className="relative shrink-0 flex items-center">
                  <select
                    value={pickupTime}
                    onChange={(e) => {
                      setPickupTime(e.target.value);
                      setPickupTimeErr(undefined);
                    }}
                    className="bg-transparent text-sm sm:text-[0.9375rem] font-medium text-ink focus:outline-none cursor-pointer pr-4 appearance-none"
                    aria-label={t("pickupDateTime")}
                  >
                    <option value="" disabled className="bg-muted text-ink-3">
                      {t("time")}
                    </option>
                    {slots.map((s) => (
                      <option key={s} value={s} className="bg-muted text-ink">
                        {s}
                      </option>
                    ))}
                  </select>
                  <Clock
                    aria-hidden
                    className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 size-3.5 text-ink-3"
                  />
                </div>
              </div>
              <FieldErr msg={pickupDateErr || pickupTimeErr} />
            </div>

            {/* ── FIELD 3: DROP DATE & TIME ── */}
            <div
              className={cn(
                "flex flex-col justify-between rounded-xl bg-muted border transition-all p-3 min-h-[4.5rem]",
                returnDateErr || returnTimeErr
                  ? "border-danger"
                  : "border-line hover:border-line-strong",
              )}
            >
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold tracking-[0.1em] uppercase text-accent-ink dark:text-accent">
                <CalendarDays aria-hidden className="size-3.5 shrink-0 text-accent-ink dark:text-accent" />
                <span>{t("dropDateTime")}</span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <DateButton
                  id="return-date"
                  value={returnDate}
                  first={first}
                  last={last}
                  locale={locale}
                  onChange={(k) => {
                    setReturnDate(k);
                    setReturnDateErr(undefined);
                  }}
                />
                <span className="text-ink-3/30 select-none" aria-hidden>
                  |
                </span>
                <div className="relative shrink-0 flex items-center">
                  <select
                    value={returnTime}
                    onChange={(e) => {
                      setReturnTime(e.target.value);
                      setReturnTimeErr(undefined);
                    }}
                    className="bg-transparent text-sm sm:text-[0.9375rem] font-medium text-ink focus:outline-none cursor-pointer pr-4 appearance-none"
                    aria-label={t("dropDateTime")}
                  >
                    <option value="" disabled className="bg-muted text-ink-3">
                      {t("time")}
                    </option>
                    {slots.map((s) => (
                      <option key={s} value={s} className="bg-muted text-ink">
                        {s}
                      </option>
                    ))}
                  </select>
                  <Clock
                    aria-hidden
                    className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 size-3.5 text-ink-3"
                  />
                </div>
              </div>
              <FieldErr msg={returnDateErr || returnTimeErr} />
            </div>

            {/* ── FIELD 4: FIND CARS BUTTON ── */}
            <button
              type="button"
              onClick={handleFindCars}
              className="w-full lg:w-auto h-full min-h-[4.5rem] flex items-center justify-center gap-2 px-6 sm:px-8 py-3 bg-accent hover:bg-accent-hover active:scale-[0.98] text-on-accent font-bold text-sm sm:text-base rounded-xl transition-all shadow-md shrink-0 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-accent/60"
            >
              <Search aria-hidden className="size-4.5 stroke-[2.5]" />
              <span>{t("findCars")}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
