export const ANALYTICS_CONSENT_STORAGE_KEY = "zippy-analytics-consent";
export const ANALYTICS_CONSENT_EVENT = "zippy-analytics-consent-change";

export type AnalyticsConsentStatus = "accepted" | "declined" | null;

export type AnalyticsParamValue = string | number | boolean;
export type AnalyticsParams = Record<string, AnalyticsParamValue>;

const PRIVATE_ROUTE_SEGMENTS = [
  "/admin",
  "/account",
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
];

const FORBIDDEN_PII_KEYS = new Set([
  "email",
  "phone",
  "phone_number",
  "telephone",
  "mobile",
  "name",
  "user_name",
  "customer_name",
  "display_name",
  "address",
  "note",
  "customer_note",
  "password",
  "token",
]);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Strips optional /hi or /mr prefix to check route privacy consistently. */
export function normalizePathWithoutLocale(pathname: string): string {
  if (pathname === "/hi" || pathname === "/mr") return "/";
  if (pathname.startsWith("/hi/") || pathname.startsWith("/mr/")) {
    return pathname.slice(3);
  }
  return pathname;
}

/** Private, account, auth, and admin routes are excluded from GA4 tracking. */
export function isAnalyticsTrackablePath(pathname: string): boolean {
  const normalized = normalizePathWithoutLocale(pathname);
  return !PRIVATE_ROUTE_SEGMENTS.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  );
}

export function readStoredAnalyticsConsent(): AnalyticsConsentStatus {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
    if (value === "accepted" || value === "declined") return value;
    return null;
  } catch {
    return null;
  }
}

export function writeStoredAnalyticsConsent(status: "accepted" | "declined"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, status);
    window.dispatchEvent(new CustomEvent(ANALYTICS_CONSENT_EVENT, { detail: status }));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
}

export function sanitizeAnalyticsParams(params: AnalyticsParams): AnalyticsParams {
  const safe: AnalyticsParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (FORBIDDEN_PII_KEYS.has(key.toLowerCase())) continue;
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      safe[key] = value;
    }
  }
  return safe;
}

export function trackGaEvent(eventName: string, params: AnalyticsParams = {}): void {
  if (typeof window === "undefined") return;
  if (readStoredAnalyticsConsent() !== "accepted") return;
  if (!isAnalyticsTrackablePath(window.location.pathname)) return;
  if (typeof window.gtag !== "function") return;
  window.gtag("event", eventName, sanitizeAnalyticsParams(params));
}

export function trackVehicleListView(locale: string, vehicleCount: number): void {
  trackGaEvent("view_item_list", {
    item_list_name: "Zippy Self-Drive Fleet",
    locale,
    item_count: vehicleCount,
  });
}

export function trackVehicleDetailView(carSlug: string, carModel: string, locale: string): void {
  trackGaEvent("view_item", {
    item_id: carSlug,
    item_name: carModel,
    item_category: "Self-Drive Car Rental",
    locale,
  });
}

export function trackContactClick(
  method: "phone" | "whatsapp" | "email" | "directions",
  ctaLocation: string,
  carSlug?: string,
): void {
  trackGaEvent("contact_click", {
    contact_method: method,
    cta_location: ctaLocation,
    ...(carSlug ? { item_id: carSlug } : {}),
  });
}

export function trackEnquiryStart(ctaLocation: string, carSlug?: string): void {
  trackGaEvent("begin_checkout", {
    cta_location: ctaLocation,
    ...(carSlug ? { item_id: carSlug } : {}),
  });
}

export function trackEnquirySubmitted(
  channel: "account_api" | "whatsapp",
  carSlug?: string,
  packageCode?: string,
): void {
  trackGaEvent("generate_lead", {
    lead_channel: channel,
    ...(carSlug ? { item_id: carSlug } : {}),
    ...(packageCode ? { package_code: packageCode } : {}),
  });
}
