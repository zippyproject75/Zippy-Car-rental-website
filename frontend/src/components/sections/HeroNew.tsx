"use client";

import { ArrowRight, Car, CheckCircle2, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import Image from "next/image";
import { AnimatePresence, LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useHomepageSlider } from "@/services/slider/useHomepageSlider";
import type { ResolvedHomepageSlide } from "@/types/homepage-slider";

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

export interface HeroNewProps {
  /** Optional slides passed by Admin Live Preview so preview shares the exact homepage slider. */
  previewSlides?: ResolvedHomepageSlide[];
  /** Server-rendered global slides so first paint immediately reflects admin slider configuration. */
  initialSlides?: ResolvedHomepageSlide[];
}

export function HeroNew({ previewSlides, initialSlides }: HeroNewProps = {}) {
  const t = useTranslations("Hero");
  const prefersReducedMotion = useReducedMotion();
  const isPreviewMode = previewSlides !== undefined;
  const { customSlides: storedCustomSlides } = useHomepageSlider(!isPreviewMode, initialSlides);
  const activeCustomSlides = previewSlides ?? storedCustomSlides;
  const usingCustomSlides = activeCustomSlides.length > 0;

  const defaultSlides: HeroSlide[] = SLIDE_ASSETS.map((asset) => {
    const sk = `slides.${asset.key}` as const;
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
      vehicleSpec: t(`${sk}.vehicleSpec`),
      vehicleTagline: t(`${sk}.vehicleTagline`),
      vehicleRate: t(`${sk}.vehicleRate`),
      vehicleImage: asset.vehicleImage,
      vehicleFallback: asset.vehicleFallback,
      vehicleHref: asset.vehicleHref,
      ariaLabel: `${t(`${sk}.headlinePrefix`)} ${t(`${sk}.headlineHighlight`)} ${t(`${sk}.headlineSuffix`)}`,
    };
  });

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalSlides = usingCustomSlides ? activeCustomSlides.length : defaultSlides.length;
  const safeSlideIndex = totalSlides > 0 ? activeSlideIndex % totalSlides : 0;

  // Autoplay function: starts or restarts the 5000ms timer
  const startAutoplay = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (totalSlides <= 1) return;
    timerRef.current = setInterval(() => {
      setDirection(1);
      setActiveSlideIndex((prev) => (prev + 1) % totalSlides);
    }, AUTOPLAY_INTERVAL);
  }, [totalSlides]);

  // Start autoplay immediately on load and clean up properly on unmount
  useEffect(() => {
    startAutoplay();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [startAutoplay]);

  // Preload upcoming slide background & vehicle images for default built-in slides
  useEffect(() => {
    if (typeof window === "undefined" || usingCustomSlides) return;
    const nextIndex = (safeSlideIndex + 1) % defaultSlides.length;
    const nextSlideData = defaultSlides[nextIndex];
    if (nextSlideData) {
      const bgImg = new window.Image();
      bgImg.src = nextSlideData.bgImage;
      const vehImg = new window.Image();
      vehImg.src = nextSlideData.vehicleImage;
    }
  }, [safeSlideIndex, usingCustomSlides]);

  // Manual navigation handlers that reset the 5s autoplay countdown
  const nextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setDirection(1);
    setActiveSlideIndex((prev) => (prev + 1) % totalSlides);
    startAutoplay();
  }, [totalSlides, startAutoplay]);

  const prevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setDirection(-1);
    setActiveSlideIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
    startAutoplay();
  }, [totalSlides, startAutoplay]);

  const goToSlide = useCallback(
    (idx: number) => {
      if (idx === safeSlideIndex || idx < 0 || idx >= totalSlides) return;
      setDirection(idx > safeSlideIndex ? 1 : -1);
      setActiveSlideIndex(idx);
      startAutoplay();
    },
    [safeSlideIndex, totalSlides, startAutoplay],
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
        className="relative w-full overflow-hidden bg-[#0d0e12] text-white select-none"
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
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e12]/85 via-[#0d0e12]/25 to-[#0d0e12]/35" />
                </div>

                <div className="relative z-10 flex h-full w-full max-w-7xl mx-auto items-end px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
                  <div className="max-w-xl">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 border border-white/20 backdrop-blur-md mb-3 shadow-sm">
                      <Sparkles className="size-3.5 text-[#d4b373]" />
                      <span className="text-[0.72rem] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#d4b373]">
                        {t("customBadge")}
                      </span>
                    </div>
                    <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.12] drop-shadow-md">
                      {t("customHeadlineLead")}{" "}
                      <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4b373] via-amber-200 to-[#d4b373]">
                        {t("customHeadlineHighlight")}
                      </span>{" "}
                      {t("customHeadlineSuffix")}
                    </h1>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <Link
                        href="/book"
                        className="group relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white font-bold text-sm sm:text-base shadow-xl shadow-red-700/35 hover:from-red-500 hover:to-red-600 transition-all duration-300"
                      >
                        <span>{t("bookYourRide")}</span>
                        <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform duration-200" />
                      </Link>
                      <Link
                        href="/cars"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-black/50 hover:bg-black/70 border border-white/25 hover:border-[#d4b373] text-white hover:text-[#d4b373] font-semibold text-sm sm:text-base backdrop-blur-md transition-all duration-300"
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
                  <picture>
                    <source srcSet={activeSlide.bgImage} type="image/webp" />
                    <Image
                      src={activeSlide.bgFallback}
                      alt=""
                      fill
                      priority={safeSlideIndex === 0}
                      sizes="100vw"
                      className="size-full object-cover object-center"
                    />
                  </picture>

                  {/* Cinematic multi-stop gradient washes ensuring 100% text readability */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0d0e12] via-[#0d0e12]/85 to-[#0d0e12]/40 lg:to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0d0e12] via-transparent to-[#0d0e12]/60" />

                  {/* Subtle atmospheric ambient glow */}
                  <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />
                  <div className="absolute bottom-0 right-1/4 w-[500px] h-[300px] rounded-full bg-[#d4b373]/15 blur-3xl pointer-events-none" />
                </div>

                {/* Layer B: Foreground Content Stage (Text on Left, Synchronized Car Showcase on Right) */}
                <div className="relative z-10 w-full h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-12 items-center w-full pt-8 pb-16 sm:pt-12 sm:pb-20 lg:py-0">
                    {/* Left Column: Eyebrow, Headline, Description, Features & CTAs */}
                    <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center text-left">
                      {/* Eyebrow Trust Pill */}
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md self-start mb-4 shadow-sm">
                        <Sparkles className="size-3.5 text-[#d4b373]" />
                        <span className="text-[0.72rem] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#d4b373]">
                          {activeSlide.badge}
                        </span>
                      </div>

                      {/* Animated High-Contrast Headline */}
                      <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-5xl xl:text-6xl font-black text-white tracking-tight leading-[1.12] mb-4 drop-shadow-md">
                        {activeSlide.headlinePrefix}{" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#d4b373] via-amber-200 to-[#d4b373]">
                          {activeSlide.headlineHighlight}
                        </span>{" "}
                        {activeSlide.headlineSuffix}
                      </h1>

                      {/* Supporting Description */}
                      <p className="text-sm sm:text-base md:text-lg text-white/85 max-w-xl leading-relaxed mb-6 drop-shadow-sm font-normal">
                        {activeSlide.description}
                      </p>

                      {/* Key Highlights / Feature Chips */}
                      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-8">
                        {activeSlide.features.map((feature, fIdx) => (
                          <div
                            key={fIdx}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 backdrop-blur-md text-xs sm:text-sm font-medium text-white/90 shadow-sm"
                          >
                            <CheckCircle2 className="size-3.5 sm:size-4 text-[#d4b373] shrink-0" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>

                      {/* Primary & Secondary Action Buttons */}
                      <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                        <Link
                          href={activeSlide.primaryHref}
                          className="group relative inline-flex items-center justify-center gap-2.5 px-6 sm:px-8 py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-red-700 text-white font-bold text-sm sm:text-base shadow-xl shadow-red-700/35 hover:shadow-red-600/55 hover:from-red-500 hover:to-red-600 transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                        >
                          <span>{activeSlide.primaryCta}</span>
                          <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform duration-200" />
                        </Link>

                        <Link
                          href={activeSlide.secondaryHref}
                          className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 hover:border-[#d4b373] text-white hover:text-[#d4b373] font-semibold text-sm sm:text-base backdrop-blur-md transition-all duration-300 transform hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4b373]"
                        >
                          <span>{activeSlide.secondaryCta}</span>
                        </Link>
                      </div>
                    </div>

                    {/* Right Column: SYNCHRONIZED CAR SHOWCASE BOX */}
                    <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center relative">
                      <div className="w-full max-w-[520px] rounded-3xl overflow-hidden bg-black/65 border border-white/20 backdrop-blur-xl shadow-2xl p-4 sm:p-6 transition-all duration-300 hover:border-[#d4b373]/50">
                        {/* Showcase Box Header: Featured Fleet Badge & Spec */}
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/20 border border-accent/40 text-accent font-bold text-xs uppercase tracking-wider">
                            <Sparkles className="size-3.5" />
                            <span>{t("verifiedFleet")}</span>
                          </div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85 bg-white/10 px-2.5 py-1 rounded-lg border border-white/10">
                            <Car className="size-3.5 text-[#d4b373]" />
                            <span>{activeSlide.vehicleSpec}</span>
                          </div>
                        </div>

                        {/* Vehicle Image Stage (Smooth, non-blank presentation) */}
                        <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-gradient-to-b from-white/5 via-white/0 to-transparent flex items-center justify-center p-2">
                          <picture>
                            <source srcSet={activeSlide.vehicleImage} type="image/webp" />
                            <Image
                              src={activeSlide.vehicleFallback}
                              alt={activeSlide.vehicleName}
                              fill
                              priority={true}
                              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 520px"
                              className="size-full object-contain object-center transition-transform duration-500 hover:scale-105"
                            />
                          </picture>
                        </div>

                        {/* Showcase Box Footer: Synchronized Vehicle Name, Tagline & Rental Rate */}
                        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                          <div>
                            <h3 className="text-base sm:text-lg font-black text-white leading-tight">
                              {activeSlide.vehicleName}
                            </h3>
                            <p className="text-xs text-white/70 line-clamp-1 mt-0.5">
                              {activeSlide.vehicleTagline}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="text-[0.68rem] uppercase font-bold tracking-wider text-[#d4b373]">
                              {t("startingLabel")}
                            </p>
                            <p className="text-sm sm:text-base font-black text-white">
                              {activeSlide.vehicleRate}
                            </p>
                          </div>
                        </div>

                        {/* Direct Book Link */}
                        <div className="mt-3 pt-2">
                          <Link
                            href={activeSlide.vehicleHref}
                            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/10 hover:bg-accent text-white font-bold text-xs uppercase tracking-wider transition-colors duration-200"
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
                className="hidden sm:inline-flex absolute left-4 top-1/2 -translate-y-1/2 z-30 size-11 items-center justify-center rounded-full bg-black/45 border border-white/20 text-white backdrop-blur-md hover:bg-black/70 hover:border-[#d4b373] hover:text-[#d4b373] transition-colors cursor-pointer"
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label={t("nextSlide")}
                className="hidden sm:inline-flex absolute right-4 top-1/2 -translate-y-1/2 z-30 size-11 items-center justify-center rounded-full bg-black/45 border border-white/20 text-white backdrop-blur-md hover:bg-black/70 hover:border-[#d4b373] hover:text-[#d4b373] transition-colors cursor-pointer"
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
              className="flex items-center gap-2 sm:gap-2.5 px-4 py-2 rounded-full bg-black/50 border border-white/15 backdrop-blur-md shadow-lg"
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
                    className={`relative overflow-hidden transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d4b373] ${
                      isActive
                        ? "h-2 sm:h-2.5 w-6 sm:w-10 rounded-full bg-[#d4b373] shadow-md shadow-[#d4b373]/50 scale-100"
                        : "h-2 sm:h-2.5 w-2 sm:w-2.5 rounded-full bg-white/35 hover:bg-white/75"
                    }`}
                  >
                    {/* Active Timer Animation Bar */}
                    {isActive && totalSlides > 1 && (
                      <m.span
                        key={`bar-${safeSlideIndex}-${totalSlides}`}
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: AUTOPLAY_INTERVAL / 1000, ease: "linear" }}
                        className="absolute inset-0 bg-white/40"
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
