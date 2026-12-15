/**
 * Shared by next.config.ts (build time) and the app. Keep this file free of path aliases
 * so the Next.js config loader can import it directly.
 */
export type SiteEnv = "development" | "preview" | "production";

export function resolveSiteEnv(): SiteEnv {
  const value = process.env.NEXT_PUBLIC_SITE_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV;
  if (value === "production" || value === "preview" || value === "development") return value;
  return "development";
}

export function isProductionSite(): boolean {
  return resolveSiteEnv() === "production";
}

export function buildContentSecurityPolicy(options: {
  isDev: boolean;
  mapsEnabled: boolean;
  gaEnabled?: boolean;
  apiOrigin?: string;
  storageOrigin?: string;
}): string {
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    // Static prerendering is incompatible with per-request nonces; Next.js and next-themes
    // inline bootstrap scripts therefore need 'unsafe-inline'. GA4 loads only when configured and consented.
    "script-src": [
      "'self'",
      "'unsafe-inline'",
      ...(options.isDev ? ["'unsafe-eval'"] : []),
      ...(options.gaEnabled ? ["https://www.googletagmanager.com"] : []),
    ],
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      ...(options.storageOrigin ? [options.storageOrigin] : []),
      ...(options.gaEnabled
        ? ["https://www.google-analytics.com", "https://www.googletagmanager.com"]
        : []),
    ],
    "font-src": ["'self'"],
    "connect-src": [
      "'self'",
      ...(options.apiOrigin ? [options.apiOrigin] : []),
      ...(options.gaEnabled
        ? [
            "https://www.google-analytics.com",
            "https://*.google-analytics.com",
            "https://*.analytics.google.com",
            "https://www.googletagmanager.com",
          ]
        : []),
      ...(options.isDev ? ["ws:", "wss:"] : []),
    ],
    // Google Maps Embed API iframes load only after a visitor clicks "View map".
    "frame-src": options.mapsEnabled ? ["https://www.google.com"] : ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
    "manifest-src": ["'self'"],
  };
  const policy = Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
  return options.isDev ? policy : `${policy}; upgrade-insecure-requests`;
}
