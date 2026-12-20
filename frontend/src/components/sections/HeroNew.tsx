"use client";

import { ArrowRight, Car as CarIcon, CheckCircle2, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import Image from "next/image";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useHomepageSlider } from "@/services/slider/useHomepageSlider";
import type { ResolvedHomepageSlide } from "@/types/homepage-slider";
import type { Car } from "@/types/car";
import { formatInr } from "@/lib/formatting";
import { useLocale } from "next-intl";
import { getPublicSpecs } from "@/features/cars/specs";

interface HeroSlide {
  id: string;
  badge: string;
  headlinePrefix: string;
  headlineHighlight: string;
  headlineSuffix: string;
  description: string;
  features: string[];
  primaryCta: string;
  primaryHref: string;
  secondaryCta: string;
  secondaryHref: string;
  bgImage: string;
  bgFallback: string;
  // Synchronized Car Showcase Data
  vehicleName: string;
  vehicleSpec: string;
  vehicleTagline: string;
  vehicleRate: string;
  vehicleImage: string;
  vehicleFallback: string;
  vehicleHref: string;
  ariaLabel: string;
}

const SLIDE_ASSETS = [
  {
    id: "pune-brezza",
    key: "1",
    primaryHref: "/book",
    secondaryHref: "/cars",
    bgImage: "/images/hero/bg-pune-twilight.webp",
    bgFallback: "/images/hero/bg-pune-twilight.jpg",
    vehicleImage: "/images/cars/breeza_side_view.webp",
    vehicleFallback: "/images/cars/breeza_side_view.png",
    vehicleHref: "/book?car=brezza",
  },
  {
    id: "family-ertiga",
    key: "2",
    primaryHref: "/book?car=ertiga-1",
    secondaryHref: "/cars",
    bgImage: "/images/hero/bg-western-ghats.webp",
    bgFallback: "/images/hero/bg-western-ghats.jpg",
    vehicleImage: "/images/cars/ertiga_side_view.webp",
    vehicleFallback: "/images/cars/ertiga_side_view.png",
    vehicleHref: "/book?car=ertiga-1",
  },
  {
    id: "flexible-baleno",
    key: "3",
    primaryHref: "/cars",
    secondaryHref: "/book",
    bgImage: "/images/hero/bg-night-highway.webp",
    bgFallback: "/images/hero/bg-night-highway.jpg",
    vehicleImage: "/images/cars/baleno_side_view.webp",
    vehicleFallback: "/images/cars/baleno_side_view.png",
    vehicleHref: "/book?car=baleno",
  },
  {
    id: "doorstep-fronx",
    key: "4",
    primaryHref: "/book",
    secondaryHref: "/how-it-works",
    bgImage: "/images/hero/bg-modern-driveway.webp",
    bgFallback: "/images/hero/bg-modern-driveway.jpg",
    vehicleImage: "/images/cars/fronx_side_view.webp",
    vehicleFallback: "/images/cars/fronx_side_view.png",
    vehicleHref: "/book?car=fronx",
  },
  {
    id: "fleet-xl6",
    key: "5",
    primaryHref: "/cars",
    secondaryHref: "/book",
    bgImage: "/images/hero/bg-showroom-stage.webp",
    bgFallback: "/images/hero/bg-showroom-stage.jpg",
    vehicleImage: "/images/cars/XL6_side_view.webp",
    vehicleFallback: "/images/cars/XL6_side_view.png",
    vehicleHref: "/book?car=xl6",
  },
  {
    id: "weekend-creta",
    key: "6",
    primaryHref: "/book",
    secondaryHref: "/cars",
    bgImage: "/images/hero/bg-mountain-sunset.webp",
    bgFallback: "/images/hero/bg-mountain-sunset.jpg",
    vehicleImage: "/images/hero/creta-highway-sunset.webp",
    vehicleFallback: "/images/hero/creta-highway-sunset.jpg",
    vehicleHref: "/book",
  },
] as const;

const AUTOPLAY_INTERVAL = 5000;

/**
 * Get the daily rate string for a car from its rentalPricing data.
 * Returns the actual database price for approved pricing, or "Price on Request" otherwise.
 * No hardcoded fallback prices - this ensures single source of truth from the database.
 */
function getDailyRate(
  car: Car | undefined,
  tc: (key: "perDay" | "priceOnRequest") => string,
  locale: string,
): string {
  const perDaySuffix = tc("perDay");

  if (!car?.rentalPricing || car.rentalPricing.length === 0) {
    return tc("priceOnRequest");
  }

  // First, try to find approved 12-hour package pricing
  const approved12h = car.rentalPricing.find(
    (p) => p.packageCode === "12-hour" && p.pricingStatus === "APPROVED" && p.amountInr !== null,
  );

  if (approved12h?.amountInr !== null && approved12h?.amountInr !== undefined) {
    return `${formatInr(approved12h.amountInr, locale as never)}${perDaySuffix}`;
  }

  // Fallback to hourly pricing - calculate daily rate (24 hours)
  const approvedHourly = car.rentalPricing.find(
    (p) => p.packageCode === "hourly" && p.pricingStatus === "APPROVED" && p.amountInr !== null,
  );

  if (approvedHourly?.amountInr !== null && approvedHourly?.amountInr !== undefined) {
    const hourlyRate = approvedHourly.amountInr;
    const dailyRate = hourlyRate * 24;
    return `${formatInr(dailyRate, locale as never)}${perDaySuffix}`;
  }

  // If pricing is pending or on request, show "Price on Request"
  const pendingOrRequest = car.rentalPricing.find(
    (p) => p.pricingStatus === "PENDING" || p.pricingStatus === "PRICE_ON_REQUEST",
  );

  if (pendingOrRequest?.pricingStatus === "PRICE_ON_REQUEST") {
    return tc("priceOnRequest");
  }

  // No approved pricing available - show "Price on Request"
  return tc("priceOnRequest");
}

/**
 * Get the vehicle spec string from car data (transmission, seats, fuel).
 * Falls back to translation text if car data is unavailable.
 */
function getVehicleSpec(car: Car | undefined): string {
  if (!car) {
    // For slides without a car (like slide 6), return empty string
    return "";
  }

  const specs = getPublicSpecs(car, true); // Show confirmed specs in development
  const transmission = specs.find((s) => s.key === "transmission");
  const seats = specs.find((s) => s.key === "seats");
  const fuel = specs.find((s) => s.key === "fuel");

  const parts: string[] = [];
  if (seats?.value) parts.push(`${seats.value} Seats`);
  if (transmission?.value) parts.push(transmission.value as string);
  if (fuel?.value) parts.push(fuel.value as string);

  return parts.length > 0 ? parts.join(" · ") : "";
}

export interface HeroNewProps {
  /** Optional slides passed by Admin Live Preview so preview shares the exact homepage slider. */
  previewSlides?: ResolvedHomepageSlide[];
  /** Server-rendered global slides so first paint immediately reflects admin slider configuration. */
  initialSlides?: ResolvedHomepageSlide[];
  /** Server-rendered cars data for dynamic pricing in slider cards. */
  cars?: readonly Car[];
}

export function HeroNew({ previewSlides, initialSlides, cars }: HeroNewProps = {}) {
  const t = useTranslations("Hero");
  const tc = useTranslations("Common");
  const locale = useLocale();
  const prefersReducedMotion = useReducedMotion();
  const isPreviewMode = previewSlides !== undefined;
  const { customSlides: storedCustomSlides } = useHomepageSlider(!isPreviewMode, initialSlides);
  const activeCustomSlides = previewSlides ?? storedCustomSlides;
  const usingCustomSlides = activeCustomSlides.length > 0;

  // Create a map of car ID to car data for quick lookup
  const carMap = new Map((cars ?? []).map((car) => [car.id, car]));

  const defaultSlides: HeroSlide[] = SLIDE_ASSETS.map((asset) => {
    const sk = `slides.${asset.key}` as const;
    // Map slide key to car ID for dynamic pricing
    const carIdMap: Record<string, string> = {
      "1": "brezza",
      "2": "ertiga-1",
      "3": "baleno",
      "4": "fronx",
      "5": "xl6",
    };
    const carId = carIdMap[asset.key];
    const car = carId ? carMap.get(carId) : undefined;
    return {
      id: asset.id,
      badge: t(`${sk}.badge`),
      headlinePrefix: t(`${sk}.headlinePrefix`),
      headlineHighlight: t(`${sk}.headlineHighlight`),
      headlineSuffix: t(`${sk}.headlineSuffix`),
      description: t(`${sk}.description`),
      features: [t(`${sk}.f1`), t(`${sk}.f2`), t(`${sk}.f3`), t(`${sk}.f4`)],
      primaryCta: t(`${sk}.primaryCta`),
      primaryHref: asset.primaryHref,
      secondaryCta: t(`${sk}.secondaryCta`),
      secondaryHref: asset.secondaryHref,
      bgImage: asset.bgImage,
      bgFallback: asset.bgFallback,
      vehicleName: t(`${sk}.vehicleName`),
      vehicleSpec: getVehicleSpec(car),
      vehicleTagline: t(`${sk}.vehicleTagline`),
      vehicleRate: getDailyRate(car, tc, locale),
      vehicleImage: asset.vehicleImage,
      vehicleFallback: asset.vehicleFallback,
      vehicleHref: asset.vehicleHref,
      ariaLabel: `${t(`${sk}.headlinePrefix`)} ${t(`${sk}.headlineHighlight`)} ${t(`${sk}.headlineSuffix`)}`,
    };
  });

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const totalSlidesRef = useRef(0);

  const totalSlides = usingCustomSlides ? activeCustomSlides.length : defaultSlides.length;
  const safeSlideIndex = totalSlides > 0 ? activeSlideIndex % totalSlides : 0;

  // Update ref when totalSlides changes
  useEffect(() => {
    totalSlidesRef.current = totalSlides;
  }, [totalSlides]);

  // Autoplay function: starts or restarts the 5000ms timer
  const startAutoplay = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    const currentTotal = totalSlidesRef.current;
    if (currentTotal <= 1) return;
    timerRef.current = setInterval(() => {
      setDirection(1);
      setActiveSlideIndex((prev) => (prev + 1) % currentTotal);
    }, AUTOPLAY_INTERVAL);
  }, []);

  // Start autoplay immediately on load and clean up properly on unmount
  useEffect(() => {
    startAutoplay();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [startAutoplay]);

  // Defer preloading next slide background & vehicle images so slide 0 LCP gets network priority.
  useEffect(() => {
    if (typeof window === "undefined" || usingCustomSlides) return;
    const nextIndex = (safeSlideIndex + 1) % defaultSlides.length;
    const nextSlideData = defaultSlides[nextIndex];
    if (!nextSlideData) return;
    const timer = window.setTimeout(() => {
      const bgImg = new window.Image();
      bgImg.src = nextSlideData.bgImage;
      const vehImg = new window.Image();
      vehImg.src = nextSlideData.vehicleImage;
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [safeSlideIndex, usingCustomSlides, defaultSlides]);

  // Manual navigation handlers that reset the 5s autoplay countdown
  const nextSlide = useCallback(() => {
    const currentTotal = totalSlidesRef.current;
    if (currentTotal <= 1) return;
    setDirection(1);
    setActiveSlideIndex((prev) => (prev + 1) % currentTotal);
    startAutoplay();
  }, [startAutoplay]);

  const prevSlide = useCallback(() => {
    const currentTotal = totalSlidesRef.current;
    if (currentTotal <= 1) return;
    setDirection(-1);
    setActiveSlideIndex((prev) => (prev - 1 + currentTotal) % currentTotal);
    startAutoplay();
  }, [startAutoplay]);

  const goToSlide = useCallback(
    (idx: number) => {
      const currentTotal = totalSlidesRef.current;
      if (idx === safeSlideIndex || idx < 0 || idx >= currentTotal) return;
      setDirection(idx > safeSlideIndex ? 1 : -1);
      setActiveSlideIndex(idx);
      startAutoplay();
    },
    [safeSlideIndex, startAutoplay],
  );

  // Touch Swipe Support for mobile
  const touchStartXRef = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (touch) {
      touchStartXRef.current = touch.clientX;
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    if (touch && touchStartXRef.current !== null) {
      const diff = touchStartXRef.current - touch.clientX;
      if (diff > 45) {
        nextSlide();
      } else if (diff < -45) {
        prevSlide();
      }
    }
    touchStartXRef.current = null;
  };

  const activeCustomSlide = usingCustomSlides
    ? (activeCustomSlides[safeSlideIndex] ?? activeCustomSlides[0])
    : undefined;
  const activeSlide: HeroSlide = defaultSlides[safeSlideIndex] ?? defaultSlides[0]!;

  // Horizontal sliding variants: The entire slide frame (background + car showcase + text + CTAs)
  // moves together as ONE unified frame horizontally!
  const fullSlideVariants = {
    enter: (dir: number) => ({
      x: prefersReducedMotion ? "0%" : dir > 0 ? "100%" : "-100%",
      opacity: prefersReducedMotion ? 0 : 1,
    }),
    center: {
      x: "0%",
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: prefersReducedMotion ? "0%" : dir > 0 ? "-100%" : "100%",
      opacity: prefersReducedMotion ? 0 : 1,
    }),
  };

  return (
    <LazyMotion features={domAnimation}>
      <section
        aria-label="Zippy Car Rental Promotional Showcase"
        className="relative w-full overflow-hidden bg-sunken text-ink select-none dark:bg-[#0d0e12] dark:text-white"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* ── 1. IMMERSIVE FULL-WIDTH HERO SLIDER STAGE (75-85vh on desktop, auto-fit on mobile/landscape) ── */}
        <div className="relative w-full overflow-hidden lg:h-[78vh] lg:min-h-[680px] lg:max-h-[840px] flex items-center">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            {activeCustomSlide ? (
              <m.div
                key={activeCustomSlide.id}
                custom={direction}
                variants={fullSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "tween", ease: [0.25, 1, 0.5, 1], duration: 0.65 },
                  opacity: { duration: 0.35 },
                }}
                className="relative w-full min-h-[420px] sm:min-h-[520px] lg:min-h-0 lg:absolute lg:inset-0 lg:size-full overflow-hidden"
              >
                <div className="absolute inset-0 size-full pointer-events-none">
                  <Image
                    src={activeCustomSlide.objectUrl}
                    unoptimized
                    alt={`Zippy Car Rental promotional slide ${safeSlideIndex + 1}`}
                    fill
                    priority={safeSlideIndex === 0}
                    sizes="100vw"
                    className="size-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-sunken/85 via-sunken/25 to-sunken/35 dark:from-[#0d0e12]/85 dark:via-[#0d0e12]/25 dark:to-[#0d0e12]/35" />
                </div>

                <div className="relative z-10 flex h-full w-full max-w-7xl mx-auto items-end px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
                  <div className="max-w-xl">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-muted/50 border border-line backdrop-blur-md mb-3 shadow-sm dark:bg-black/50 dark:border-white/20">
                      <Sparkles className="size-3.5 text-accent-ink dark:text-[#d4b373]" />
                      <span className="text-[0.72rem] sm:text-xs font-bold tracking-[0.2em] uppercase text-accent-ink dark:text-[#d4b373]">
                        {t("customBadge")}
                      </span>
                    </div>
                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-ink tracking-tight leading-[1.12] drop-shadow-md dark:text-white">
                      {t("customHeadlineLead")}{" "}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-accent-hover to-accent dark:from-[#d4b373] dark:via-amber-200 dark:to-[#d4b373]">
                        {t("customHeadlineHighlight")}
                      </span>{" "}
                      {t("customHeadlineSuffix")}
                    </h1>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <Link
                        href="/book"
                        className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-on-accent font-bold text-sm sm:text-base shadow-xl shadow-red-700/35 hover:from-red-500 hover:to-red-600 transition-all duration-300"
                      >
                        <span>{t("bookYourRide")}</span>
                        <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform duration-200" />
                      </Link>
                      <Link
                        href="/cars"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-muted/50 hover:bg-muted/70 border border-line hover:border-accent text-ink hover:text-accent font-semibold text-sm sm:text-base backdrop-blur-md transition-all duration-300 dark:bg-black/50 dark:hover:bg-black/70 dark:border-white/25 dark:hover:border-[#d4b373] dark:text-white dark:hover:text-[#d4b373]"
                      >
                        <span>{t("exploreFleet")}</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </m.div>
            ) : (
              <m.div
                key={activeSlide.id}
                custom={direction}
                variants={fullSlideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { type: "tween", ease: [0.25, 1, 0.5, 1], duration: 0.65 },
                  opacity: { duration: 0.35 },
                }}
                className="relative w-full lg:absolute lg:inset-0 lg:size-full overflow-hidden"
              >
                {/* Layer A: Full-Bleed High-Resolution Scenic Background Image */}
                <div className="absolute inset-0 size-full pointer-events-none">
                  <Image
                    src={activeSlide.bgImage}
                    alt=""
                    fill
                    priority={safeSlideIndex === 0}
                    sizes="100vw"
                    className="size-full object-cover object-center"
                  />

                  {/* Cinematic multi-stop gradient washes ensuring 100% text readability */}
                  <div className="absolute inset-0 bg-gradient-to-r from-sunken via-sunken/85 to-sunken/40 lg:to-transparent dark:from-[#0d0e12] dark:via-[#0d0e12]/85 dark:to-[#0d0e12]/40" />
                  <div className="absolute inset-0 bg-gradient-to-t from-sunken via-transparent to-sunken/60 dark:from-[#0d0e12] dark:via-transparent dark:to-[#0d0e12]/60" />

                  {/* Subtle atmospheric ambient glow */}
                  <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />
                  <div className="absolute bottom-0 right-1/4 w-[500px] h-[300px] rounded-full bg-accent/15 blur-3xl pointer-events-none" />
                </div>

                {/* Layer B: Foreground Content Stage (Text on Left, Synchronized Car Showcase on Right) */}
                <div className="relative z-10 w-full h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center w-full pt-8 pb-16 sm:pt-12 sm:pb-20 lg:py-0">
                    {/* Left Column: Eyebrow, Headline, Description, Features & CTAs */}
                    <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center text-left">
                      {/* Eyebrow Trust Pill */}
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-muted/10 border border-line backdrop-blur-md self-start mb-4 shadow-sm dark:bg-white/10 dark:border-white/20">
                        <Sparkles className="size-3.5 text-accent-ink dark:text-[#d4b373]" />
                        <span className="text-[0.72rem] sm:text-xs font-bold tracking-[0.2em] uppercase text-accent-ink dark:text-[#d4b373]">
                          {activeSlide.badge}
                        </span>
                      </div>

                      {/* Animated High-Contrast Headline */}
                      <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-black text-ink tracking-tight leading-[1.12] mb-4 drop-shadow-md dark:text-white">
                        {activeSlide.headlinePrefix}{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-accent-hover to-accent dark:from-[#d4b373] dark:via-amber-200 dark:to-[#d4b373]">
                          {activeSlide.headlineHighlight}
                        </span>{" "}
                        {activeSlide.headlineSuffix}
                      </h1>

                      {/* Supporting Description */}
                      <p className="text-sm sm:text-base md:text-lg text-ink-2 max-w-xl leading-relaxed mb-6 drop-shadow-sm font-normal dark:text-white/85">
                        {activeSlide.description}
                      </p>

                      {/* Key Highlights / Feature Chips */}
                      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-8">
                        {activeSlide.features.map((feature, fIdx) => (
                          <div
                            key={fIdx}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/50 border border-line backdrop-blur-md text-xs sm:text-sm font-medium text-ink shadow-sm dark:bg-black/50 dark:border-white/15 dark:text-white/90"
                          >
                            <CheckCircle2 className="size-3.5 sm:size-4 text-accent-ink dark:text-[#d4b373] shrink-0" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>

                      {/* Primary & Secondary Action Buttons */}
                      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                        <Link
                          href={activeSlide.primaryHref}
                          className="group relative inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-on-accent font-bold text-sm sm:text-base shadow-xl shadow-red-700/35 hover:shadow-red-600/55 hover:from-red-500 hover:to-red-600 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          <span>{activeSlide.primaryCta}</span>
                          <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform duration-200" />
                        </Link>

                        <Link
                          href={activeSlide.secondaryHref}
                          className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-xl bg-muted/10 hover:bg-muted/15 border border-line hover:border-accent text-ink hover:text-accent font-semibold text-sm sm:text-base backdrop-blur-md transition-all duration-300 transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:bg-white/10 dark:hover:bg-white/15 dark:border-white/20 dark:hover:border-[#d4b373] dark:text-white dark:hover:text-[#d4b373]"
                        >
                          <span>{activeSlide.secondaryCta}</span>
                        </Link>
                      </div>
                    </div>

                    {/* Right Column: SYNCHRONIZED CAR SHOWCASE BOX */}
                    <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center relative">
                      <div className="w-full max-w-[520px] rounded-3xl overflow-hidden bg-muted/65 border border-line backdrop-blur-xl shadow-2xl p-4 sm:p-6 transition-all duration-300 hover:border-accent/50 dark:bg-black/65 dark:border-white/20 dark:hover:border-[#d4b373]/50">
                        {/* Showcase Box Header: Featured Fleet Badge & Spec */}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/20 border border-accent/40 text-accent font-bold text-xs uppercase tracking-wider">
                            <Sparkles className="size-3.5" />
                            <span>{t("verifiedFleet")}</span>
                          </div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-2 bg-muted/10 px-2.5 py-1 rounded-lg border border-line dark:text-white/85 dark:bg-white/10 dark:border-white/10">
                            <CarIcon className="size-3.5 text-accent-ink dark:text-[#d4b373]" />
                            <span>{activeSlide.vehicleSpec}</span>
                          </div>
                        </div>

                        {/* Vehicle Image Stage (Smooth, non-blank presentation) */}
                        <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-gradient-to-b from-muted/5 via-muted/0 to-transparent flex items-center justify-center p-2 dark:from-white/5 dark:via-white/0">
                          <Image
                            src={activeSlide.vehicleImage}
                            alt={activeSlide.vehicleName}
                            fill
                            priority={safeSlideIndex === 0}
                            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 520px"
                            className="size-full object-contain object-center transition-transform duration-500 hover:scale-105"
                          />
                        </div>

                        {/* Showcase Box Footer: Synchronized Vehicle Name, Tagline & Rental Rate */}
                        <div className="mt-4 pt-3 border-t border-line flex items-center justify-between gap-3 dark:border-white/10">
                          <div>
                            <h3 className="text-base sm:text-lg font-black text-ink leading-tight dark:text-white">
                              {activeSlide.vehicleName}
                            </h3>
                            <p className="text-xs text-ink-2 line-clamp-1 mt-0.5 dark:text-white/70">
                              {activeSlide.vehicleTagline}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-[0.68rem] uppercase font-bold tracking-wider text-accent-ink dark:text-[#d4b373]">
                              {t("startingLabel")}
                            </p>
                            <p className="text-sm sm:text-base font-black text-ink dark:text-white">
                              {activeSlide.vehicleRate}
                            </p>
                          </div>
                        </div>

                        {/* Direct Book Link */}
                        <div className="mt-3 pt-2">
                          <Link
                            href={activeSlide.vehicleHref}
                            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-muted/10 hover:bg-accent text-ink font-bold text-xs uppercase tracking-wider transition-colors duration-200 dark:bg-white/10 dark:text-white"
                          >
                            <span>
                              {t("rentThisVehicle", {
                                vehicle:
                                  activeSlide.vehicleName.split(" ")[2] || t("carFallbackWord"),
                              })}
                            </span>
                            <ArrowRight className="size-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </m.div>
            )}
          </AnimatePresence>

          {totalSlides > 1 ? (
            <>
              <button
                type="button"
                onClick={prevSlide}
                aria-label={t("previousSlide")}
                className="hidden sm:inline-flex absolute left-4 top-1/2 -translate-y-1/2 z-30 size-11 items-center justify-center rounded-full bg-muted/45 border border-line text-ink backdrop-blur-md hover:bg-muted/70 hover:border-accent hover:text-accent transition-colors cursor-pointer dark:bg-black/45 dark:border-white/20 dark:text-white dark:hover:bg-black/70 dark:hover:border-[#d4b373] dark:hover:text-[#d4b373]"
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label={t("nextSlide")}
                className="hidden sm:inline-flex absolute right-4 top-1/2 -translate-y-1/2 z-30 size-11 items-center justify-center rounded-full bg-muted/45 border border-line text-ink backdrop-blur-md hover:bg-muted/70 hover:border-accent hover:text-accent transition-colors cursor-pointer dark:bg-black/45 dark:border-white/20 dark:text-white dark:hover:bg-black/70 dark:hover:border-[#d4b373] dark:hover:text-[#d4b373]"
              >
                <ChevronRight aria-hidden className="size-5" />
              </button>
            </>
          ) : null}

          {/* ── Slide Navigation Controls: Dynamic Indicators with Active State ── */}
          <div className="absolute bottom-4 sm:bottom-6 left-0 right-0 z-30 flex items-center justify-center gap-2 sm:gap-3 px-4">
            <div
              role="tablist"
              aria-label="Promotional hero slider navigation"
              className="flex items-center gap-2 sm:gap-2.5 px-4 py-2 rounded-full bg-muted/50 border border-line backdrop-blur-md shadow-lg dark:bg-black/50 dark:border-white/15"
            >
              {(usingCustomSlides ? activeCustomSlides : defaultSlides).map((slide, idx) => {
                const isActive = idx === safeSlideIndex;
                const label = usingCustomSlides
                  ? `Go to slide ${idx + 1}: ${(slide as ResolvedHomepageSlide).fileName}`
                  : `Go to slide ${idx + 1}: ${(slide as HeroSlide).badge} - ${(slide as HeroSlide).vehicleName}`;
                return (
                  <button
                    key={slide.id}
                    role="tab"
                    type="button"
                    data-slider-dot="true"
                    onClick={() => goToSlide(idx)}
                    aria-label={label}
                    aria-selected={isActive}
                    className={`relative overflow-hidden transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-accent dark:focus-visible:ring-[#d4b373] ${
                      isActive
                        ? "h-2 sm:h-2.5 w-6 sm:w-10 rounded-full bg-accent shadow-md shadow-accent/50 scale-100 dark:bg-[#d4b373] dark:shadow-[#d4b373]/50"
                        : "h-2 sm:h-2.5 w-2 sm:w-2.5 rounded-full bg-ink-2/35 hover:bg-ink-2/75 dark:bg-white/35 dark:hover:bg-white/75"
                    }`}
                  >
                    {/* Active Timer Animation Bar */}
                    {isActive && totalSlides > 1 && (
                      <m.span
                        key={`bar-${safeSlideIndex}-${totalSlides}`}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: AUTOPLAY_INTERVAL / 1000, ease: "linear" }}
                        className="absolute inset-0 bg-ink/40 dark:bg-white/40"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}
