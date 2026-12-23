"use client";

import { LazyMotion, domAnimation, m, useReducedMotion } from "motion/react";

type CardTheme = "blue" | "violet" | "gold" | "emerald";

interface StepItem {
  stepNumber: string;
  title: string;
  description: string;
  theme: CardTheme;
  featured?: boolean;
  icon: () => React.JSX.Element;
}

const THEME_STYLES: Record<
  CardTheme,
  {
    cardSurface: string;
    borderGlow: string;
    innerAura: string;
    floorGlow: string;
    divider: string;
  }
> = {
  blue: {
    cardSurface:
      "bg-gradient-to-b from-[#0b182e]/85 via-[#081020]/90 to-[#060912]/95 border-[#38bdf8]/70 group-hover:border-[#60a5fa]",
    borderGlow:
      "shadow-[0_0_24px_rgba(56,189,248,0.28),0_16px_38px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(186,230,253,0.35),inset_0_-18px_28px_rgba(14,165,233,0.18)] group-hover:shadow-[0_0_34px_rgba(56,189,248,0.48),0_20px_44px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(224,242,254,0.5),inset_0_-20px_32px_rgba(14,165,233,0.28)]",
    innerAura: "from-[#38bdf8]/25 via-[#0284c7]/10 to-transparent",
    floorGlow: "bg-[#38bdf8]/55",
    divider: "via-[#38bdf8]/80",
  },
  violet: {
    cardSurface:
      "bg-gradient-to-b from-[#1e0f33]/85 via-[#130a22]/90 to-[#080610]/95 border-[#c084fc]/70 group-hover:border-[#d8b4fe]",
    borderGlow:
      "shadow-[0_0_24px_rgba(192,132,252,0.28),0_16px_38px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(243,232,255,0.35),inset_0_-18px_28px_rgba(168,85,247,0.18)] group-hover:shadow-[0_0_34px_rgba(192,132,252,0.48),0_20px_44px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(243,232,255,0.5),inset_0_-20px_32px_rgba(168,85,247,0.28)]",
    innerAura: "from-[#c084fc]/25 via-[#9333ea]/10 to-transparent",
    floorGlow: "bg-[#c084fc]/55",
    divider: "via-[#c084fc]/80",
  },
  gold: {
    cardSurface:
      "bg-gradient-to-b from-[#2b1f09]/90 via-[#191206]/95 to-[#0b0803]/98 border-[#fbbf24]/90 group-hover:border-[#fde68a]",
    borderGlow:
      "shadow-[0_0_36px_rgba(251,191,36,0.42),0_20px_46px_rgba(0,0,0,0.9),inset_0_1px_1.5px_rgba(254,243,199,0.55),inset_0_-22px_34px_rgba(245,158,11,0.24)] group-hover:shadow-[0_0_48px_rgba(251,191,36,0.6),0_24px_52px_rgba(0,0,0,0.95),inset_0_1px_2px_rgba(254,243,199,0.7),inset_0_-24px_38px_rgba(245,158,11,0.34)]",
    innerAura: "from-[#fbbf24]/30 via-[#f59e0b]/12 to-transparent",
    floorGlow: "bg-[#fbbf24]/70",
    divider: "via-[#fde047]",
  },
  emerald: {
    cardSurface:
      "bg-gradient-to-b from-[#092418]/85 via-[#071810]/90 to-[#040c08]/95 border-[#22c55e]/70 group-hover:border-[#4ade80]",
    borderGlow:
      "shadow-[0_0_24px_rgba(34,197,94,0.28),0_16px_38px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(220,252,231,0.35),inset_0_-18px_28px_rgba(16,185,129,0.18)] group-hover:shadow-[0_0_34px_rgba(34,197,94,0.48),0_20px_44px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(220,252,231,0.5),inset_0_-20px_32px_rgba(16,185,129,0.28)]",
    innerAura: "from-[#22c55e]/25 via-[#10b981]/10 to-transparent",
    floorGlow: "bg-[#22c55e]/55",
    divider: "via-[#4ade80]/80",
  },
};

// ── 1. Luxury 3D-Style SVG Icons ──
function CarFront3DIcon() {
  return (
    <svg viewBox="0 0 80 64" fill="none" className="size-16 sm:size-[4.5rem]" aria-hidden="true">
      <defs>
        <linearGradient id="carBodyGrad" x1="40" y1="14" x2="40" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="65%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id="carGlassGrad" x1="40" y1="17" x2="40" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
      {/* Ground shadow */}
      <ellipse cx="40" cy="54" rx="28" ry="4.5" fill="#000000" fillOpacity="0.6" />
      {/* Tires */}
      <rect x="13" y="42" width="9" height="11" rx="2.5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
      <rect x="58" y="42" width="9" height="11" rx="2.5" fill="#0f172a" stroke="#334155" strokeWidth="1" />
      {/* Side mirrors */}
      <path d="M12 29L17 27V31L12 31.5Z" fill="#e2e8f0" />
      <path d="M68 29L63 27V31L68 31.5Z" fill="#e2e8f0" />
      {/* Cabin roof */}
      <path
        d="M19 30L24.5 16.5C25.5 14.3 27.6 13 30 13H50C52.4 13 54.5 14.3 55.5 16.5L61 30H19Z"
        fill="url(#carBodyGrad)"
      />
      {/* Windshield */}
      <path d="M22.5 28.5L26.8 17.5H53.2L57.5 28.5H22.5Z" fill="url(#carGlassGrad)" />
      {/* Windshield reflection */}
      <path d="M27 27L31 18.5H36L31.5 27H27Z" fill="white" fillOpacity="0.16" />
      {/* Main front body */}
      <rect x="12" y="29" width="56" height="18" rx="6" fill="url(#carBodyGrad)" />
      {/* Lower bumper */}
      <path d="M14 42H66V45C66 47.2 64.2 49 62 49H18C15.8 49 14 47.2 14 45V42Z" fill="#1e293b" />
      {/* Sport grille */}
      <rect x="29" y="34" width="22" height="7" rx="2" fill="#0f172a" stroke="#94a3b8" strokeWidth="1" />
      <line x1="31" y1="37.5" x2="49" y2="37.5" stroke="#475569" strokeWidth="1" />
      {/* Glowing LED headlights */}
      <path
        d="M15 33.5H25L23.5 38H15.5C14.7 38 14 37.3 14 36.5V34.5C14 33.9 14.4 33.5 15 33.5Z"
        fill="#e0f2fe"
        className="drop-shadow-[0_0_8px_rgba(125,211,252,0.95)]"
      />
      <path
        d="M65 33.5H55L56.5 38H64.5C65.3 38 66 37.3 66 36.5V34.5C66 33.9 65.6 33.5 65 33.5Z"
        fill="#e0f2fe"
        className="drop-shadow-[0_0_8px_rgba(125,211,252,0.95)]"
      />
      {/* Plate */}
      <rect x="33" y="43.5" width="14" height="3.5" rx="1" fill="#e2e8f0" />
    </svg>
  );
}

function CalendarClock3DIcon() {
  return (
    <svg viewBox="0 0 72 64" fill="none" className="size-16 sm:size-[4.5rem]" aria-hidden="true">
      <defs>
        <linearGradient id="calHeaderGrad" x1="12" y1="12" x2="54" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#7e22ce" />
        </linearGradient>
        <linearGradient id="calBodyGrad" x1="33" y1="22" x2="33" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="clockBadgeGrad" x1="40" y1="32" x2="60" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      {/* Calendar body */}
      <rect
        x="11"
        y="12"
        width="44"
        height="40"
        rx="8"
        fill="url(#calBodyGrad)"
        className="drop-shadow-[0_8px_14px_rgba(0,0,0,0.55)]"
      />
      {/* Calendar top bar */}
      <path d="M11 20C11 15.6 14.6 12 19 12H47C51.4 12 55 15.6 55 20V23H11V20Z" fill="url(#calHeaderGrad)" />
      {/* Rings */}
      <rect x="20" y="7" width="4.5" height="9" rx="2.25" fill="#e9d5ff" />
      <rect x="41.5" y="7" width="4.5" height="9" rx="2.25" fill="#e9d5ff" />
      {/* Date squares */}
      <rect x="17" y="28" width="6.5" height="5.5" rx="1.5" fill="#6b21a8" fillOpacity="0.75" />
      <rect x="27" y="28" width="6.5" height="5.5" rx="1.5" fill="#6b21a8" fillOpacity="0.75" />
      <rect x="37" y="28" width="6.5" height="5.5" rx="1.5" fill="#6b21a8" fillOpacity="0.75" />
      <rect x="17" y="38" width="6.5" height="5.5" rx="1.5" fill="#6b21a8" fillOpacity="0.75" />
      <rect x="27" y="38" width="6.5" height="5.5" rx="1.5" fill="#a855f7" />
      {/* 3D Golden Clock Badge */}
      <circle
        cx="50"
        cy="43"
        r="12.5"
        fill="url(#clockBadgeGrad)"
        stroke="#fef3c7"
        strokeWidth="1.5"
        className="drop-shadow-[0_4px_12px_rgba(245,158,11,0.6)]"
      />
      <circle cx="50" cy="43" r="9.5" fill="#1e1b18" />
      <path d="M50 37.5V43L54 45.5" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MapPin3DIcon() {
  return (
    <svg viewBox="0 0 72 64" fill="none" className="size-16 sm:size-[4.5rem]" aria-hidden="true">
      <defs>
        <linearGradient id="mapLeft" x1="10" y1="22" x2="26" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="mapMid" x1="26" y1="16" x2="46" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="pinGrad" x1="36" y1="10" x2="36" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="60%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
      </defs>
      {/* Folded 3D Map */}
      <path
        d="M9 27L25 20L46 26L63 19V47L46 54L25 48L9 54V27Z"
        fill="url(#mapLeft)"
        stroke="#f59e0b"
        strokeWidth="1.5"
        strokeLinejoin="round"
        className="drop-shadow-[0_10px_16px_rgba(0,0,0,0.6)]"
      />
      <path d="M25 20L46 26V54L25 48V20Z" fill="url(#mapMid)" />
      {/* Route dashes on map */}
      <path d="M16 42C22 39 27 32 34 36C41 40 48 33 55 30" stroke="#15803d" strokeWidth="2.2" strokeDasharray="3 3" strokeLinecap="round" />
      {/* Pin ground shadow */}
      <ellipse cx="36" cy="41.5" rx="6" ry="2.2" fill="#000000" fillOpacity="0.35" />
      {/* 3D Red Pin */}
      <path
        d="M36 9C29.4 9 24 14.3 24 20.8C24 29.5 36 41 36 41C36 41 48 29.5 48 20.8C48 14.3 42.6 9 36 9Z"
        fill="url(#pinGrad)"
        stroke="#fecaca"
        strokeWidth="1.2"
        className="drop-shadow-[0_6px_12px_rgba(239,68,68,0.65)]"
      />
      <circle cx="36" cy="20.5" r="4.8" fill="#ffffff" />
    </svg>
  );
}

function WhatsApp3DIcon() {
  return (
    <svg viewBox="0 0 68 64" fill="none" className="size-16 sm:size-[4.5rem]" aria-hidden="true">
      <defs>
        <linearGradient id="waCircleGrad" x1="14" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="55%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>
      {/* Speech bubble tail + outer white ring */}
      <path
        d="M34 7C20.2 7 9 18.2 9 32C9 36.8 10.4 41.3 12.8 45.1L10.3 55.2L20.7 52.7C24.6 55.4 29.1 57 34 57C47.8 57 59 45.8 59 32C59 18.2 47.8 7 34 7Z"
        fill="#ffffff"
        className="drop-shadow-[0_8px_18px_rgba(34,197,94,0.5)]"
      />
      <path
        d="M34 10.5C22.1 10.5 12.5 20.1 12.5 32C12.5 36.4 13.8 40.5 16.2 43.9L14.3 51.3L21.9 49.4C25.4 52 29.5 53.5 34 53.5C45.9 53.5 55.5 43.9 55.5 32C55.5 20.1 45.9 10.5 34 10.5Z"
        fill="url(#waCircleGrad)"
      />
      {/* Glossy highlight */}
      <ellipse cx="34" cy="18" rx="13" ry="5" fill="white" fillOpacity="0.18" />
      {/* Phone handset */}
      <path
        d="M42.8 36.8C42.1 36.4 38.7 34.8 38.1 34.6C37.5 34.4 37.1 34.3 36.6 35C36.2 35.7 34.9 37.2 34.5 37.6C34.1 38 33.7 38.1 33 37.7C32.3 37.3 30 36.5 27.3 34.1C25.2 32.2 23.8 29.8 23.4 29.1C23 28.4 23.4 28 23.8 27.6C24.1 27.3 24.6 26.7 25 26.2C25.4 25.7 25.5 25.4 25.8 24.9C26 24.4 25.9 24 25.7 23.6C25.5 23.2 24.1 19.9 23.5 18.5C22.9 17.1 22.3 17.3 21.9 17.3H20.7C20.2 17.3 19.4 17.6 18.8 18.2C18.2 19 16.4 20.6 16.4 23.9C16.4 27.2 18.8 30.3 19.2 30.7C19.6 31.2 24 38.1 30.9 41C32.5 41.8 33.8 42.2 34.8 42.6C36.4 43.1 37.8 43 38.9 42.8C40.2 42.6 42.7 41.2 43.3 39.7C43.8 38.2 43.8 37.1 43.7 36.8C43.5 36.8 43.4 36.8 42.8 36.8Z"
        fill="#ffffff"
      />
    </svg>
  );
}

function ShieldCheck3DIcon() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="size-16 sm:size-[4.5rem]" aria-hidden="true">
      <defs>
        <linearGradient id="shieldRim" x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id="shieldInner" x1="32" y1="12" x2="32" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e1b14" />
          <stop offset="100%" stopColor="#090806" />
        </linearGradient>
      </defs>
      <path
        d="M32 7L53 14.5V29.5C53 43.2 43.8 54.4 32 58C20.2 54.4 11 43.2 11 29.5V14.5L32 7Z"
        fill="url(#shieldRim)"
        className="drop-shadow-[0_0_20px_rgba(245,158,11,0.5)]"
      />
      <path
        d="M32 11.5L48.5 17.5V29.5C48.5 40.5 41.2 49.6 32 53C22.8 49.6 15.5 40.5 15.5 29.5V17.5L32 11.5Z"
        fill="url(#shieldInner)"
      />
      <path
        d="M22.5 31.5L28.8 38L42 24.5"
        stroke="#fde047"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="drop-shadow-[0_0_10px_rgba(253,224,71,0.85)]"
      />
    </svg>
  );
}

// ── 2. Hexagonal Gold Badge + Crown for Step 03 ──
function HexStepBadge({ stepNumber, featured }: { stepNumber: string; featured?: boolean }) {
  return (
    <div className="relative flex flex-col items-center">
      {featured && (
        <>
          {/* Radial golden light burst behind Step 03 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 size-28 rounded-full bg-[radial-gradient(circle,rgba(253,224,71,0.55)_0%,rgba(245,158,11,0.18)_45%,transparent_75%)] blur-md"
          />
          {/* Floating Golden Crown */}
          <svg
            viewBox="0 0 36 24"
            fill="none"
            className="relative z-10 w-8 h-5 mb-0.5 drop-shadow-[0_0_10px_rgba(253,224,71,0.9)]"
            aria-hidden="true"
          >
            <path
              d="M4 19L2 7L11 13L18 3L25 13L34 7L32 19H4Z"
              fill="url(#crownGrad)"
              stroke="#fef9c3"
              strokeWidth="1.1"
              strokeLinejoin="round"
            />
            <rect x="4" y="20.5" width="28" height="2.2" rx="1.1" fill="#fde047" />
            <defs>
              <linearGradient id="crownGrad" x1="18" y1="3" x2="18" y2="19" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="55%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>
            </defs>
          </svg>
        </>
      )}

      {/* Golden Hexagon Badge */}
      <div
        className={`relative flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
          featured ? "size-13 sm:size-14" : "size-11 sm:size-12"
        }`}
      >
        <svg viewBox="0 0 56 56" fill="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={`hexGold-${stepNumber}`} x1="28" y1="2" x2="28" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <polygon
            points="28,2 51,15 51,41 28,54 5,41 5,15"
            fill={`url(#hexGold-${stepNumber})`}
            stroke="#fef3c7"
            strokeWidth="2"
            className={
              featured
                ? "drop-shadow-[0_0_18px_rgba(251,191,36,0.9)]"
                : "drop-shadow-[0_0_12px_rgba(251,191,36,0.65)]"
            }
          />
        </svg>
        <span className="relative z-10 font-display font-black text-sm sm:text-base text-[#1c1406] tracking-tight">
          {stepNumber}
        </span>
      </div>
    </div>
  );
}

// ── 3. Glowing Circular >> Arrow Connector ──
function GlowingArrowBadge({
  direction,
  reducedMotion,
}: {
  direction: "right" | "down";
  reducedMotion: boolean | null;
}) {
  return (
    <div
      className={`flex items-center justify-center size-8 sm:size-9 rounded-full bg-[#0b0d14]/95 border border-[#fbbf24]/75 shadow-[0_0_16px_rgba(251,191,36,0.55),inset_0_0_8px_rgba(251,191,36,0.2)] ${
        direction === "down" ? "rotate-90" : ""
      }`}
    >
      <m.svg
        viewBox="0 0 24 24"
        fill="none"
        className="size-4 text-[#fde68a]"
        animate={reducedMotion ? undefined : { x: [0, 1.5, 0] }}
        transition={reducedMotion ? undefined : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        aria-hidden="true"
      >
        <path
          d="M7 7L12 12L7 17M13 7L18 12L13 17"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </m.svg>
    </div>
  );
}

// ── 4. Luxury Car Silhouette & Golden Streaks Background ──
function LuxuryBackdropVisuals() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Top-left subtle golden sweeping ribbon */}
      <svg
        viewBox="0 0 500 220"
        fill="none"
        className="absolute -top-8 -left-16 w-[340px] sm:w-[480px] opacity-65"
      >
        <path
          d="M-20 150C90 120 180 40 360 -10"
          stroke="url(#ribbonTop)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M-40 175C100 135 210 60 420 5"
          stroke="url(#ribbonTop)"
          strokeWidth="1"
          strokeOpacity="0.45"
        />
        <defs>
          <linearGradient id="ribbonTop" x1="0" y1="150" x2="360" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d4b373" stopOpacity="0" />
            <stop offset="50%" stopColor="#fde68a" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#d4b373" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Luxury Car Silhouette in Upper Left */}
      <svg
        viewBox="0 0 420 180"
        fill="none"
        className="hidden sm:block absolute top-8 -left-10 lg:left-0 w-[290px] lg:w-[370px] opacity-55"
      >
        <defs>
          <linearGradient id="silBody" x1="40" y1="40" x2="360" y2="150" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2b261d" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#14161e" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#05060a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="silStroke" x1="20" y1="60" x2="340" y2="130" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.55" />
            <stop offset="65%" stopColor="#d4b373" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#d4b373" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Coupe / Sedan profile */}
        <path
          d="M10 125C24 102 65 82 115 76L168 44C198 32 252 32 292 48L345 78C374 84 392 98 395 116C397 129 384 138 364 140H24C12 140 4 134 10 125Z"
          fill="url(#silBody)"
          stroke="url(#silStroke)"
          strokeWidth="1.5"
        />
        {/* Side window contour */}
        <path
          d="M135 76L176 49C202 40 242 40 274 52L312 76H135Z"
          fill="#07080d"
          stroke="#d4b373"
          strokeOpacity="0.2"
          strokeWidth="1"
        />
        {/* Wheel arches */}
        <circle cx="118" cy="134" r="24" fill="#06070b" stroke="#d4b373" strokeOpacity="0.22" strokeWidth="1.4" />
        <circle cx="305" cy="134" r="23" fill="#06070b" stroke="#d4b373" strokeOpacity="0.14" strokeWidth="1.2" />
        {/* Headlight glow */}
        <ellipse cx="332" cy="98" rx="18" ry="6" fill="#fde68a" fillOpacity="0.45" className="blur-xs" />
        <path d="M322 98L344 96" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      {/* Bottom-right golden sweeping ribbon */}
      <svg
        viewBox="0 0 520 180"
        fill="none"
        className="absolute -bottom-6 -right-12 w-[340px] sm:w-[480px] opacity-65"
      >
        <path
          d="M40 165C190 130 330 70 510 25"
          stroke="url(#ribbonBottom)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="ribbonBottom" x1="40" y1="165" x2="510" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d4b373" stopOpacity="0" />
            <stop offset="55%" stopColor="#fde68a" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#d4b373" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Ambient deep golden center spotlight */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[420px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.12)_0%,rgba(212,179,115,0.03)_50%,transparent_75%)] blur-2xl" />
    </div>
  );
}

// ── 5. The 5 Preserved Steps ──
const JOURNEY_STEPS: StepItem[] = [
  {
    stepNumber: "01",
    title: "Choose Your Car",
    description: "Select your vehicle.",
    theme: "blue",
    icon: CarFront3DIcon,
  },
  {
    stepNumber: "02",
    title: "Choose Package",
    description: "12hr or 24hr rental.",
    theme: "violet",
    icon: CalendarClock3DIcon,
  },
  {
    stepNumber: "03",
    title: "Pickup Location",
    description: "Choose pickup point.",
    theme: "gold",
    featured: true,
    icon: MapPin3DIcon,
  },
  {
    stepNumber: "04",
    title: "Send Enquiry",
    description: "Submit via WhatsApp.",
    theme: "emerald",
    icon: WhatsApp3DIcon,
  },
  {
    stepNumber: "05",
    title: "Confirm Rental",
    description: "Owner confirms.",
    theme: "blue",
    icon: ShieldCheck3DIcon,
  },
];

export function RentalJourneyFlowchart({
  id = "how-it-works-flowchart",
  embedded = false,
}: {
  id?: string;
  embedded?: boolean;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id={id}
      aria-labelledby="journey-title"
      className={`relative w-full overflow-hidden bg-[#05060a] text-white select-none ${
        embedded ? "py-10 sm:py-12" : "py-16 sm:py-20 lg:py-24"
      }`}
    >
      <LuxuryBackdropVisuals />

      <div className="container-site max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <LazyMotion features={domAnimation}>
          {/* ── Section Heading & Subtitle ── */}
          <div className="max-w-3xl mx-auto text-center mb-14 sm:mb-16 lg:mb-20">
            {/* Eyebrow with Flanking Golden Lines */}
            <div className="inline-flex items-center justify-center gap-3.5 mb-3">
              <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-[#d4b373]" />
              <span className="text-xs sm:text-[0.8125rem] font-bold tracking-[0.26em] text-[#e5c57e] uppercase">
                YOUR JOURNEY
              </span>
              <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-[#d4b373]" />
            </div>

            {/* Main Headline with Swooping Golden Underline */}
            <h2
              id="journey-title"
              className="font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight"
            >
              Your Journey to a{" "}
              <span className="relative inline-block italic font-serif bg-gradient-to-r from-[#fff3c4] via-[#fbbf24] to-[#d97706] bg-clip-text text-transparent drop-shadow-[0_2px_18px_rgba(251,191,36,0.38)] pb-1">
                Perfect Rental
                <svg
                  viewBox="0 0 240 16"
                  fill="none"
                  className="absolute -bottom-1.5 left-0 w-full h-3.5 pointer-events-none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10C65 3 165 3 237 11"
                    stroke="url(#titleSwoosh)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="titleSwoosh" x1="0" y1="0" x2="240" y2="0" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.1" />
                      <stop offset="45%" stopColor="#fde68a" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.15" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h2>

            {/* Subtitle */}
            <p className="mt-4 text-sm sm:text-base md:text-lg text-white/75 max-w-xl mx-auto leading-relaxed font-normal">
              From choosing your car to confirming your rental, everything is simple and
              straightforward.
            </p>
          </div>

          {/* ── DESKTOP & TABLET: HORIZONTAL 5-STEP JOURNEY ROW ── */}
          <div className="hidden md:grid md:grid-cols-5 gap-3 lg:gap-4 xl:gap-5 relative items-stretch pt-8">
            {JOURNEY_STEPS.map((step, index) => {
              const Icon = step.icon;
              const style = THEME_STYLES[step.theme];
              return (
                <m.div
                  key={step.stepNumber}
                  initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.55,
                    delay: prefersReducedMotion ? 0 : index * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className={`relative group flex flex-col items-center ${
                    step.featured ? "z-20 md:-translate-y-2" : "z-10"
                  }`}
                >
                  {/* Glowing Circular >> Connector Between Adjacent Cards */}
                  {index < JOURNEY_STEPS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="hidden md:flex items-center justify-center absolute -right-[1.05rem] lg:-right-[1.25rem] xl:-right-[1.45rem] top-1/2 -translate-y-1/2 z-30 pointer-events-none"
                    >
                      <GlowingArrowBadge direction="right" reducedMotion={prefersReducedMotion} />
                    </div>
                  )}

                  {/* Hexagonal Gold Badge (+ Crown on Step 03) */}
                  <div
                    className={`absolute left-1/2 -translate-x-1/2 z-30 ${
                      step.featured ? "-top-11 sm:-top-12" : "-top-5 sm:-top-6"
                    }`}
                  >
                    <HexStepBadge stepNumber={step.stepNumber} featured={step.featured} />
                  </div>

                  {/* Glassmorphism Card with Neon Border */}
                  <div
                    className={`relative w-full overflow-hidden rounded-[22px] sm:rounded-[26px] border backdrop-blur-xl pt-10 sm:pt-11 pb-7 sm:pb-8 px-3 sm:px-4 lg:px-5 flex flex-col items-center justify-center text-center transition-all duration-300 group-hover:-translate-y-1.5 ${
                      style.cardSurface
                    } ${style.borderGlow} ${
                      step.featured
                        ? "min-h-[246px] sm:min-h-[264px]"
                        : "min-h-[234px] sm:min-h-[250px]"
                    }`}
                  >
                    {/* Inner Neon Spotlight Behind Icon */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 w-36 h-36 rounded-full bg-gradient-to-b ${style.innerAura} blur-xl opacity-85 group-hover:opacity-100 transition-opacity duration-300`}
                    />

                    {/* Large 3D Icon */}
                    <div className="relative z-10 flex items-center justify-center mb-3.5 transition-transform duration-300 group-hover:scale-105">
                      <Icon />
                    </div>

                    {/* Step Title */}
                    <h3 className="relative z-10 font-display text-sm sm:text-base lg:text-[1.0625rem] font-bold text-white tracking-tight leading-snug">
                      {step.title}
                    </h3>

                    {/* Step Description */}
                    <p className="relative z-10 mt-1.5 text-xs sm:text-[0.8125rem] text-white/70 leading-relaxed font-normal">
                      {step.description}
                    </p>

                    {/* Neon Accent Underline at Bottom of Card */}
                    <div
                      aria-hidden="true"
                      className={`relative z-10 mt-4 w-10 h-0.5 rounded-full bg-gradient-to-r from-transparent ${style.divider} to-transparent`}
                    />
                  </div>

                  {/* Floor Reflection Glow Underneath Each Card */}
                  <div
                    aria-hidden="true"
                    className={`mt-2 h-3.5 w-3/4 rounded-full blur-lg opacity-70 group-hover:opacity-100 transition-opacity duration-300 ${style.floorGlow}`}
                  />
                </m.div>
              );
            })}
          </div>

          {/* ── MOBILE: RESPONSIVE VERTICAL JOURNEY STACK ── */}
          <div className="md:hidden flex flex-col items-center max-w-sm mx-auto space-y-2 pt-6">
            {JOURNEY_STEPS.map((step, index) => {
              const Icon = step.icon;
              const style = THEME_STYLES[step.theme];
              return (
                <div key={step.stepNumber} className="w-full flex flex-col items-center">
                  <m.div
                    initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-30px" }}
                    transition={{
                      duration: prefersReducedMotion ? 0.01 : 0.5,
                      delay: prefersReducedMotion ? 0 : index * 0.08,
                    }}
                    className={`relative w-full group ${step.featured ? "pt-10" : "pt-5"}`}
                  >
                    {/* Hexagonal Gold Badge (+ Crown on Step 03) */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-30">
                      <HexStepBadge stepNumber={step.stepNumber} featured={step.featured} />
                    </div>

                    {/* Glassmorphism Card */}
                    <div
                      className={`relative w-full overflow-hidden rounded-2xl border backdrop-blur-xl pt-10 pb-6 px-5 flex flex-col items-center justify-center text-center ${style.cardSurface} ${style.borderGlow}`}
                    >
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full bg-gradient-to-b ${style.innerAura} blur-xl opacity-85`}
                      />
                      <div className="relative z-10 flex items-center justify-center mb-3">
                        <Icon />
                      </div>
                      <h3 className="relative z-10 font-display text-base font-bold text-white tracking-tight">
                        {step.title}
                      </h3>
                      <p className="relative z-10 mt-1 text-xs text-white/75">{step.description}</p>
                      <div
                        aria-hidden="true"
                        className={`relative z-10 mt-3 w-10 h-0.5 rounded-full bg-gradient-to-r from-transparent ${style.divider} to-transparent`}
                      />
                    </div>
                  </m.div>

                  {/* Glowing Downward >> Connector Between Steps */}
                  {index < JOURNEY_STEPS.length - 1 && (
                    <div className="py-2.5 flex justify-center">
                      <GlowingArrowBadge direction="down" reducedMotion={prefersReducedMotion} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </LazyMotion>
      </div>
    </section>
  );
}
