"use client";

import Image from "next/image";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { displayRate } from "@/lib/pricing";
import { pricingConfig, packagePricing } from "@/data/pricing";
import { formatInr } from "@/lib/formatting";
import { Link } from "@/i18n/navigation";
import type { Car, CarId } from "@/types/car";
import type { Locale } from "@/i18n/routing";

type PricingMode = "hourly" | "12-hour";

const MIN_CALCULATOR_HOURS = 12;
const DURATION_PRESETS = [12, 24, 36, 48, 72] as const;

export function FareCalculator({ catalog }: { catalog: Car[] }) {
  const locale = useLocale() as Locale;
  const t = useTranslations("Calculator");
  const tc = useTranslations("Common");
  const cars = catalog;
  const [selectedCarId, setSelectedCarId] = useState<CarId | null>(null);
  const [pricingMode, setPricingMode] = useState<PricingMode>("hourly");
  const [durationHours, setDurationHours] = useState(MIN_CALCULATOR_HOURS);
  const [durationInput, setDurationInput] = useState(String(MIN_CALCULATOR_HOURS));
  const [belowMinWarning, setBelowMinWarning] = useState(false);

  const effectiveHours = Math.max(MIN_CALCULATOR_HOURS, durationHours);

  function applyDuration(hours: number) {
    const safeHours = Math.max(MIN_CALCULATOR_HOURS, Math.round(hours));
    setDurationHours(safeHours);
    setDurationInput(String(safeHours));
    setBelowMinWarning(false);
  }

  function handleDurationInputChange(raw: string) {
    setDurationInput(raw);
    if (raw.trim() === "") {
      setBelowMinWarning(true);
      setDurationHours(MIN_CALCULATOR_HOURS);
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (Number.isNaN(parsed) || parsed < MIN_CALCULATOR_HOURS) {
      setBelowMinWarning(true);
      setDurationHours(MIN_CALCULATOR_HOURS);
      return;
    }
    setBelowMinWarning(false);
    setDurationHours(parsed);
  }

  function handleDurationBlur() {
    const parsed = Number.parseInt(durationInput, 10);
    if (Number.isNaN(parsed) || parsed < MIN_CALCULATOR_HOURS) {
      setDurationHours(MIN_CALCULATOR_HOURS);
      setDurationInput(String(MIN_CALCULATOR_HOURS));
      setBelowMinWarning(false);
    } else {
      setDurationHours(parsed);
      setDurationInput(String(parsed));
      setBelowMinWarning(false);
    }
  }

  const selectedCar = cars.find((c) => c.id === selectedCarId);
  const managedHourly = selectedCar?.rentalPricing?.find((item) => item.packageCode === "hourly");
  const rate = selectedCar?.rentalPricing
    ? managedHourly?.pricingStatus === "APPROVED" && managedHourly.amountInr !== null
      ? { amountInr: Number(managedHourly.amountInr) }
      : null
    : selectedCar
      ? displayRate(pricingConfig[selectedCar.id])
      : null;
  const managedPackage = selectedCar?.rentalPricing?.find((item) => item.packageCode === "12-hour");
  const legacyPackage =
    selectedCar && Object.hasOwn(packagePricing["12-hour"], selectedCar.id)
      ? packagePricing["12-hour"][selectedCar.id as keyof (typeof packagePricing)["12-hour"]]
      : null;
  const packagePrice = selectedCar?.rentalPricing
    ? managedPackage?.pricingStatus === "APPROVED" && managedPackage.amountInr !== null
      ? { price: Number(managedPackage.amountInr), limitKm: managedPackage.includedKm }
      : null
    : legacyPackage;

  // Calculate fare
  let baseAmount = 0;
  let totalAmount = 0;

  if (selectedCar) {
    if (pricingMode === "12-hour" && packagePrice) {
      // Use fixed 12-hour package price
      baseAmount = packagePrice.price;
    } else if (rate) {
      // Use hourly rate for minimum 12 hours (12+ hours)
      baseAmount = rate.amountInr * effectiveHours;
    }
    totalAmount = baseAmount;
  }
  const hasEstimate = Boolean(selectedCar && (pricingMode === "12-hour" ? packagePrice : rate));

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
      {/* Left: Car Selection */}
      <div className="space-y-6">
        <div>
          <h2 className="eyebrow mb-3">{t("selectVehicle")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {cars.map((car) => {
              const managedCarHourly = car.rentalPricing?.find(
                (item) => item.packageCode === "hourly",
              );
              const carRate = car.rentalPricing
                ? managedCarHourly?.pricingStatus === "APPROVED" &&
                  managedCarHourly.amountInr !== null
                  ? { amountInr: Number(managedCarHourly.amountInr) }
                  : null
                : displayRate(pricingConfig[car.id]);
              const managedCarPackage = car.rentalPricing?.find(
                (item) => item.packageCode === "12-hour",
              );
              const isSelected = selectedCarId === car.id;

              return (
                <button
                  key={car.id}
                  onClick={() => setSelectedCarId(car.id)}
                  className={`relative flex items-center gap-4 p-4 rounded-lg border-2 transition-all ${
                    isSelected
                      ? "border-accent bg-accent/5"
                      : "border-line bg-raised hover:border-line-strong"
                  }`}
                >
                  <div className="relative h-20 w-28 flex-shrink-0 overflow-hidden rounded bg-muted">
                    {car.images.primary ? (
                      <Image
                        src={car.images.primary.src}
                        alt={car.images.primary.alt[locale] || car.displayName}
                        width={112}
                        height={80}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="media-placeholder h-full w-full" />
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-display font-bold text-ink">{car.displayName}</p>
                    {carRate ? (
                      <p className="text-sm text-ink-2">
                        {formatInr(carRate.amountInr, locale)}{" "}
                        <span className="text-xs">{t("perHour")}</span>
                      </p>
                    ) : (
                      <p className="text-sm text-ink-3">{tc("priceOnRequest")}</p>
                    )}
                  </div>
                  {isSelected && (
                    <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-accent flex items-center justify-center">
                      <svg
                        className="h-3 w-3 text-on-accent"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing Mode & Duration Input */}
        <div className="rounded-lg border border-line bg-raised p-6">
          <h3 className="eyebrow mb-4">{t("usageConfig")}</h3>

          {/* Pricing Mode Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => setPricingMode("hourly")}
              className={`flex-1 rounded-md px-4 py-2 text-sm font-semibold transition-all ${
                pricingMode === "hourly"
                  ? "bg-accent text-on-accent"
                  : "bg-muted text-ink-2 hover:text-ink"
              }`}
            >
              {t("hourlyRate")}
            </button>
            <button
              type="button"
              onClick={() => setPricingMode("12-hour")}
              className={`flex-1 rounded-md px-4 py-2 text-sm font-semibold transition-all ${
                pricingMode === "12-hour"
                  ? "bg-accent text-on-accent"
                  : "bg-muted text-ink-2 hover:text-ink"
              }`}
            >
              {t("package12Hour")}
            </button>
          </div>

          {pricingMode === "hourly" ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="duration" className="text-sm font-semibold text-ink">
                  {t("durationHours")}
                </label>
                <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent-ink">
                  {effectiveHours} {effectiveHours === 1 ? t("hourSingular") : t("hourPlural")}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {DURATION_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => applyDuration(preset)}
                    className={`rounded-control border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      effectiveHours === preset
                        ? "border-accent bg-accent text-on-accent"
                        : "border-line bg-canvas text-ink-2 hover:border-line-strong hover:text-ink"
                    }`}
                  >
                    {t("presetHours", { hours: preset })}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => applyDuration(effectiveHours - 1)}
                  disabled={effectiveHours <= MIN_CALCULATOR_HOURS}
                  aria-label="Decrease hours"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line bg-canvas text-lg font-bold text-ink transition-colors hover:border-line-strong hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>
                <input
                  id="duration"
                  type="number"
                  min={MIN_CALCULATOR_HOURS}
                  step={1}
                  inputMode="numeric"
                  value={durationInput}
                  onChange={(e) => handleDurationInputChange(e.target.value)}
                  onBlur={handleDurationBlur}
                  className="w-full rounded-control border border-line bg-canvas px-4 py-2.5 text-center font-semibold text-ink focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => applyDuration(effectiveHours + 1)}
                  aria-label="Increase hours"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line bg-canvas text-lg font-bold text-ink transition-colors hover:border-line-strong hover:bg-muted"
                >
                  +
                </button>
              </div>

              <p className={`text-xs ${belowMinWarning ? "font-medium text-warning" : "text-ink-3"}`}>
                {belowMinWarning ? t("durationMinError") : t("durationMinHint")}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-sm font-semibold text-ink">{t("package12Hour")}</p>
              <p className="text-xs text-ink-3">{t("fixed12HrDesc")}</p>
              {selectedCar && packagePrice ? (
                <p className="text-sm text-ink-2 mt-2">
                  {t("packagePriceLabel", { price: formatInr(packagePrice.price, locale) })}
                </p>
              ) : (
                <p className="text-sm text-ink-3 mt-2">{t("selectVehicleForPackage")}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Fare Breakdown (Dark Theme) */}
      <div className="bg-muted border border-line rounded-2xl p-6 space-y-6 dark:bg-sunken dark:border-line-strong">
        <div>
          <h2 className="eyebrow mb-2 text-accent-ink">{t("priceIndicationTitle")}</h2>
          {selectedCar ? (
            <p className="text-sm text-ink-2 mb-2 dark:text-ink-3">
              {t("basedOnCar", { car: selectedCar.displayName })}
            </p>
          ) : (
            <p className="text-sm text-ink-2 mb-2 dark:text-ink-3">{t("selectVehicleAbove")}</p>
          )}
          <p className="font-display text-4xl font-bold text-ink dark:text-ink">
            {hasEstimate ? formatInr(totalAmount, locale) : selectedCar ? tc("priceOnRequest") : "—"}
          </p>
        </div>

        <div className="space-y-4 border-t border-line pt-4 dark:border-line-strong">
          <h3 className="eyebrow text-accent-ink">{t("fareCalculation")}</h3>

          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-ink-2 dark:text-ink-3">{t("baseCalculation")}</span>
              <span className="text-ink font-medium dark:text-ink">
                {hasEstimate
                  ? pricingMode === "12-hour" && packagePrice
                    ? t("packageCalculationValue")
                    : t("hourlyCalculationValue", {
                        hours: effectiveHours,
                        rate: formatInr(rate?.amountInr || 0, locale),
                      })
                  : selectedCar
                    ? tc("priceOnRequest")
                    : "-"}
              </span>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-ink-2 dark:text-ink-3">{t("subtotal")}</span>
              <span className="text-ink font-medium dark:text-ink">
                {selectedCar ? formatInr(baseAmount, locale) : formatInr(0, locale)}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-line pt-4 dark:border-line-strong">
          <p className="text-xs text-ink-3 leading-relaxed mb-4 dark:text-ink-3">
            {t("disclaimer")}
          </p>

          <Link
            href={selectedCar ? `/book?car=${selectedCar.slug}` : "/book"}
            className="block w-full rounded-lg bg-accent px-6 py-4 text-center font-display font-bold text-on-accent hover:bg-accent-hover transition-colors"
          >
            {t("proceedToBooking")}
          </Link>
        </div>
      </div>
    </div>
  );
}
