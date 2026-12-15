import type { MetadataRoute } from "next";
import { getPublicCars } from "@/lib/catalog";
import { CANONICAL_PRODUCTION_ORIGIN, env } from "@/lib/env";
import { sitemapEntries } from "@/lib/routes";

export const dynamic = "force-dynamic";

/**
 * Populated XML sitemap containing all eligible, canonical public URLs.
 * Emits the canonical HTTPS production origin (https://www.zippycarrental.in)
 * and safely includes currently published vehicles when backend catalog is reachable.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = env.siteUrl ?? CANONICAL_PRODUCTION_ORIGIN;
  const carsCatalog = await getPublicCars();
  return sitemapEntries({ isProduction: true, siteUrl, carsCatalog }).map((entry) => ({
    url: entry.url,
    alternates: { languages: entry.languages },
  }));
}
