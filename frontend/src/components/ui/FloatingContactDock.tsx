"use client";

import { Phone } from "lucide-react";
import { useMounted } from "@/components/layout/useMounted";
import { trackContactClick } from "@/lib/analytics";

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.14c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c.02 4.54-3.68 8.24-8.22 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.47c-.17 0-.44.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.06.41 1.42.53.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.17-.48-.29Z" />
    </svg>
  );
}

const PHONE_NUMBER_DISPLAY = "+91 99212 08410";
const PHONE_NUMBER_TEL = "+919921208410";
const WA_NUMBER = "919921208410";
const WA_MESSAGE = "Hello Zippy! I'd like to enquire about self-drive car rental in Pune.";

/**
 * Fixed vertical contact dock on the LEFT side of the viewport.
 * Houses:
 *  1. Animated Phone Button (opens native dialer via tel:)
 *  2. Animated WhatsApp Button (opens WhatsApp with prefilled enquiry)
 *
 * Requirements satisfied:
 *  - Fixed to left viewport edge throughout the entire page
 *  - Staggered gentle pulse/float animation
 *  - Respects prefers-reduced-motion via CSS
 *  - High-contrast accessible tooltips expanding to the right
 *  - Does not obscure center page content or forms
 */
export function FloatingContactDock() {
  const mounted = useMounted();

  if (!mounted) return null;

  return (
    <aside
      aria-label="Direct contact options"
      className="fixed bottom-6 right-4 sm:left-6 sm:right-auto z-40 flex flex-col items-center gap-3.5 print:hidden select-none pb-[env(safe-area-inset-bottom)]"
    >
      {/* ── BUTTON A: Direct Phone Call ── */}
      <div className="group relative flex items-center">
        <a
          href={`tel:${PHONE_NUMBER_TEL}`}
          onClick={() => trackContactClick("phone", "floating_dock")}
          aria-label={`Call Zippy Car Rental at ${PHONE_NUMBER_DISPLAY}`}
          className="animate-dock-phone relative flex size-12 sm:size-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-[#20bd5a] active:scale-95 focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2"
        >
          <Phone
            aria-hidden
            className="size-5 sm:size-5.5 transition-transform duration-200 group-hover:scale-110"
          />
        </a>

        {/* Accessible Tooltip - left on mobile, right on desktop */}
        <div
          role="tooltip"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-within:opacity-100 hidden sm:flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line/80 bg-raised/95 px-3 py-1.5 text-xs font-bold text-ink shadow-raised backdrop-blur-md right-full mr-3 sm:left-full sm:mr-0 sm:ml-3"
        >
          <span className="size-1.5 rounded-full bg-[#25D366]" />
          <span>Call: {PHONE_NUMBER_DISPLAY}</span>
        </div>
      </div>

      {/* ── BUTTON B: Direct WhatsApp Chat ── */}
      <div className="group relative flex items-center">
        <a
          href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_MESSAGE)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackContactClick("whatsapp", "floating_dock")}
          aria-label="Chat with Zippy Car Rental on WhatsApp"
          className="animate-dock-whatsapp relative flex size-12 sm:size-13 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-[#20bd5a] active:scale-95 focus-visible:outline-2 focus-visible:outline-focus focus-visible:outline-offset-2"
        >
          <WhatsAppIcon className="size-6.5 sm:size-7 text-white transition-transform duration-200 group-hover:scale-110" />
        </a>

        {/* Accessible Tooltip - left on mobile, right on desktop */}
        <div
          role="tooltip"
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-within:opacity-100 hidden sm:flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-line/80 bg-raised/95 px-3 py-1.5 text-xs font-bold text-ink shadow-raised backdrop-blur-md right-full mr-3 sm:left-full sm:mr-0 sm:ml-3"
        >
          <span className="size-1.5 rounded-full bg-[#25D366]" />
          <span>WhatsApp: {PHONE_NUMBER_DISPLAY}</span>
        </div>
      </div>
    </aside>
  );
}

// Backwards-compatible alias for any legacy imports
export { FloatingContactDock as FloatingWhatsApp };
