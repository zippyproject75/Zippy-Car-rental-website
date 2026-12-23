"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import { env } from "@/lib/env";
import type { Car } from "@/types/car";

type Variant = "card" | "detail";

const ratio: Record<Variant, string> = {
  card: "aspect-[16/10]",
  detail: "aspect-[16/9] md:aspect-video",
};

/**
 * Owner-supplied photo when present; otherwise a CSS-only placeholder in the same box.
 */
export function CarMedia({
  car,
  variant = "card",
  priority = false,
  sizes,
}: {
  car: Car;
  variant?: Variant;
  priority?: boolean;
  sizes?: string;
}) {
  const locale = useLocale() as Locale;
  const t = useTranslations();
  const photo = car.images.primary;
  const unit = car.unitIdentifier
    ? car.unitIdentifier
    : car.unitNumber
      ? t("Common.vehicleUnit", { unit: car.unitNumber })
      : null;

  // Get all images (primary + gallery)
  const allImages = [photo, ...(car.images.gallery || [])];
  const [currentIndex, setCurrentIndex] = useState(0);
  const hasMultipleImages = allImages.length > 1;

  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? allImages.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex((prev) => (prev === allImages.length - 1 ? 0 : prev + 1));
  };

  if (photo) {
    const currentImage = allImages[currentIndex];
    if (!currentImage) {
      return null;
    }
    return (
      <div className={cn("relative overflow-hidden bg-sunken", ratio[variant])}>
        <Image
          src={currentImage.src}
          alt={currentImage.alt[locale]}
          fill
          priority={priority}
          sizes={sizes ?? "(min-width: 1024px) 60vw, (min-width: 640px) 100vw, 100vw"}
          className="object-cover object-center scale-100 w-full h-full"
        />

        {car.isAvailable !== undefined ? (
          <div
            className={cn(
              "absolute top-3 right-3 sm:top-4 sm:right-4 z-10 pointer-events-none inline-flex items-center gap-1.5 rounded-full bg-[#FFFAF2]/95 px-2.5 py-1 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold shadow-sm backdrop-blur-sm dark:bg-zinc-900/90",
              car.isAvailable
                ? "text-emerald-800 border border-emerald-500/25 dark:text-emerald-300 dark:border-emerald-500/30"
                : "text-amber-800 border border-amber-500/25 dark:text-amber-300 dark:border-amber-500/30",
            )}
          >
            <span
              className={cn(
                "size-1.5 sm:size-2 rounded-full shrink-0",
                car.isAvailable ? "bg-emerald-500" : "bg-amber-500",
              )}
              aria-hidden="true"
            />
            <span className="leading-none select-none">
              {car.isAvailable ? t("Common.available") : t("Common.unavailable")}
            </span>
          </div>
        ) : null}

        {/* Navigation Arrows */}
        {hasMultipleImages && (
          <>
            <button
              onClick={goToPrevious}
              className="absolute left-1 top-1/2 -translate-y-1/2 z-20 p-1 sm:p-2.5 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm transition-all"
              style={{ minHeight: "auto", minWidth: "auto" }}
              aria-label="Previous image"
            >
              <ChevronLeft strokeWidth={1.5} className="w-2.5 h-2.5 sm:w-5 sm:h-5 text-white transition-transform duration-200 hover:scale-110" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-1 top-1/2 -translate-y-1/2 z-20 p-1 sm:p-2.5 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm transition-all"
              style={{ minHeight: "auto", minWidth: "auto" }}
              aria-label="Next image"
            >
              <ChevronRight strokeWidth={1.5} className="w-2.5 h-2.5 sm:w-5 sm:h-5 text-white transition-transform duration-200 hover:scale-110" />
            </button>

            {/* Image Indicator Dots */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex gap-0.5 sm:gap-1.5 transition-opacity">
              {allImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-[2px] h-[2px] sm:w-2 sm:h-2 rounded-full transition-all ${
                    index === currentIndex ? "bg-white" : "bg-white/50 hover:bg-white/70"
                  }`}
                  style={{ minHeight: "auto", minWidth: "auto" }}
                  aria-label={`Go to image ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={t("Placeholder.alt", {
        car: unit ? `${car.displayName} — ${unit}` : car.displayName,
      })}
      className={cn(
        "media-placeholder relative flex flex-col items-center justify-center p-6 text-center text-ink-3",
        ratio[variant],
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/10 to-transparent"
      />
      {car.isAvailable !== undefined ? (
        <div
          className={cn(
            "absolute top-3 right-3 sm:top-4 sm:right-4 z-10 pointer-events-none inline-flex items-center gap-1.5 rounded-full bg-[#FFFAF2]/95 px-2.5 py-1 sm:px-3 sm:py-1 text-[11px] sm:text-xs font-semibold shadow-sm backdrop-blur-sm dark:bg-zinc-900/90",
            car.isAvailable
              ? "text-emerald-800 border border-emerald-500/25 dark:text-emerald-300 dark:border-emerald-500/30"
              : "text-amber-800 border border-amber-500/25 dark:text-amber-300 dark:border-amber-500/30",
          )}
        >
          <span
            className={cn(
              "size-1.5 sm:size-2 rounded-full shrink-0",
              car.isAvailable ? "bg-emerald-500" : "bg-amber-500",
            )}
            aria-hidden="true"
          />
          <span className="leading-none select-none">
            {car.isAvailable ? t("Common.available") : t("Common.unavailable")}
          </span>
        </div>
      ) : null}
      <p className="font-display text-sm font-semibold tracking-wide text-ink uppercase">
        {car.displayName}
      </p>
      {env.showPendingContent ? (
        <p className="mt-1 text-xs text-ink-3">{t("Common.photoComingSoon")}</p>
      ) : null}
    </div>
  );
}
