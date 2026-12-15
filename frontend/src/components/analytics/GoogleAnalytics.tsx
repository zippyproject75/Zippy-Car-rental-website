"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useMounted } from "@/components/layout/useMounted";
import {
  ANALYTICS_CONSENT_EVENT,
  type AnalyticsConsentStatus,
  isAnalyticsTrackablePath,
  readStoredAnalyticsConsent,
  writeStoredAnalyticsConsent,
} from "@/lib/analytics";
import { env } from "@/lib/env";

const OPEN_CONSENT_EVENT = "zippy-open-analytics-consent";

function subscribeConsent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(ANALYTICS_CONSENT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(ANALYTICS_CONSENT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function useAnalyticsConsent(): AnalyticsConsentStatus {
  return useSyncExternalStore(
    subscribeConsent,
    readStoredAnalyticsConsent,
    () => null,
  );
}

export function openAnalyticsConsentBanner(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_CONSENT_EVENT));
  }
}

export function AnalyticsConsentButton() {
  const t = useTranslations("Consent");
  const mounted = useMounted();
  const consent = useAnalyticsConsent();

  if (!env.isProduction || !env.gaMeasurementId) return null;

  return (
    <button
      type="button"
      onClick={openAnalyticsConsentBanner}
      className="text-sm text-ink-3 hover:text-ink dark:text-white/60 dark:hover:text-white underline underline-offset-4 transition-colors"
    >
      {t("manageLabel")}
      {mounted && consent === "accepted" ? ` (${t("statusAccepted")})` : ""}
      {mounted && consent === "declined" ? ` (${t("statusDeclined")})` : ""}
    </button>
  );
}

export function GoogleAnalytics() {
  const measurementId = env.gaMeasurementId;
  const enabled = env.isProduction && Boolean(measurementId);
  const pathname = usePathname();
  const t = useTranslations("Consent");

  const mounted = useMounted();
  const consent = useAnalyticsConsent();
  const [forceOpen, setForceOpen] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    const onOpenBanner = () => setForceOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, onOpenBanner);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, onOpenBanner);
  }, []);

  useEffect(() => {
    if (!enabled || !measurementId || consent !== "accepted" || !scriptLoaded) return;
    if (!pathname || !isAnalyticsTrackablePath(pathname)) return;
    if (lastTrackedPathRef.current === pathname) return;
    if (typeof window.gtag !== "function") return;

    lastTrackedPathRef.current = pathname;
    window.gtag("event", "page_view", {
      page_path: pathname,
      page_location: window.location.href,
      page_title: document.title,
    });
  }, [enabled, measurementId, consent, scriptLoaded, pathname]);

  if (!enabled || !measurementId) return null;

  const isTrackable = pathname ? isAnalyticsTrackablePath(pathname) : true;
  const showBanner = mounted && isTrackable && (consent === null || forceOpen);

  function handleDecision(choice: "accepted" | "declined") {
    writeStoredAnalyticsConsent(choice);
    setForceOpen(false);
  }

  return (
    <>
      {consent === "accepted" ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
            strategy="afterInteractive"
            onLoad={() => setScriptLoaded(true)}
          />
          <Script
            id="zippy-ga4-init"
            strategy="afterInteractive"
            onReady={() => setScriptLoaded(true)}
          >
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', '${measurementId}', { send_page_view: false, anonymize_ip: true });`}
          </Script>
        </>
      ) : null}

      {showBanner ? (
        <aside
          role="region"
          aria-label={t("bannerLabel")}
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 rounded-2xl border border-line-strong bg-raised/95 p-4 sm:p-5 shadow-2xl backdrop-blur-md print:hidden"
        >
          <p className="font-display text-sm font-bold text-ink">{t("title")}</p>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-2">{t("description")}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleDecision("accepted")}
              className="inline-flex min-h-10 items-center justify-center rounded-control bg-accent px-4 text-xs font-bold text-on-accent hover:bg-accent-hover transition-colors"
            >
              {t("accept")}
            </button>
            <button
              type="button"
              onClick={() => handleDecision("declined")}
              className="inline-flex min-h-10 items-center justify-center rounded-control border border-line bg-canvas px-4 text-xs font-semibold text-ink hover:bg-muted transition-colors"
            >
              {t("reject")}
            </button>
          </div>
        </aside>
      ) : null}
    </>
  );
}
