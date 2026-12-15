import { cars } from "@/data/cars";
import { getApprovedFaqs } from "@/data/faqs";
import { getApprovedGuides } from "@/data/guides";
import { isLegalApproved, legalDocuments } from "@/data/legal";
import { site } from "@/data/site";
import { locales, localeTags, type Locale } from "@/i18n/routing";
import type { Car } from "@/types/car";
import type { SiteConfig } from "@/types/site";

/** Every public English path. Localized paths add a /hi or /mr prefix. */
export function allPublicPaths(carsCatalog: readonly Car[] = cars): string[] {
  const paths = [
    "/",
    "/cars",
    ...carsCatalog.map((c) => `/cars/${c.slug}`),
    "/locations",
    ...site.branches.map((b) => `/locations/${b.id}`),
    "/calculator",
    "/book",
    "/how-it-works",
    "/about",
    "/contact",
    "/faq",
    "/guides",
    ...getApprovedGuides().map((g) => `/guides/${g.slug}`),
    ...legalDocuments.map((d) => `/${d.slug}`),
  ];
  return [...new Set(paths)];
}

export function localizedPath(locale: Locale, path: string): string {
  if (locale === "en") return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

function contactConfirmed(config: SiteConfig): boolean {
  const c = config.contacts;
  return (
    c.primaryPhone.status === "confirmed" ||
    c.email.status === "confirmed" ||
    config.branches.some((b) => b.address.status === "confirmed")
  );
}

/** Whether the page's own content allows indexing (independent of environment). */
export function isPathContentIndexable(
  path: string,
  locale: Locale,
  config = site,
  carsCatalog: readonly Car[] = cars,
): boolean {
  if (config.copyReview[locale] !== "approved") return false;
  if (path === "/" || path === "/cars" || path === "/how-it-works" || path === "/calculator") {
    return true;
  }
  if (path === "/locations") {
    return config.branches.some((b) => b.address.status === "confirmed");
  }
  if (path.startsWith("/cars/")) {
    const car = carsCatalog.find((c) => `/cars/${c.slug}` === path);
    return car ? car.indexable : false;
  }
  if (path.startsWith("/locations/")) {
    const branch = config.branches.find((b) => `/locations/${b.id}` === path);
    return branch ? branch.address.status === "confirmed" : false;
  }
  if (path === "/book") return false;
  if (path === "/about") return config.aboutStory.status === "confirmed";
  if (path === "/contact") return contactConfirmed(config);
  if (path === "/faq") return getApprovedFaqs().length > 0;
  if (path === "/guides") return getApprovedGuides().length > 0;
  if (path.startsWith("/guides/")) {
    const slug = path.slice("/guides/".length);
    return getApprovedGuides().some((g) => g.slug === slug);
  }
  const doc = legalDocuments.find((d) => `/${d.slug}` === path);
  if (doc) return isLegalApproved(doc.content[locale]);
  return false;
}

export type SitemapEntry = { url: string; languages: Record<string, string> };

/** Sitemap entries: production only, indexable pages only, per locale. */
export function sitemapEntries(options: {
  isProduction: boolean;
  siteUrl: string | undefined;
  config?: SiteConfig;
  carsCatalog?: readonly Car[];
}): SitemapEntry[] {
  const { isProduction, siteUrl, config = site, carsCatalog = cars } = options;
  if (!isProduction || !siteUrl) return [];
  const entries: SitemapEntry[] = [];
  for (const path of allPublicPaths(carsCatalog)) {
    const indexableLocales = locales.filter((l) =>
      isPathContentIndexable(path, l, config, carsCatalog),
    );
    const languages: Record<string, string> = Object.fromEntries(
      indexableLocales.map((l) => [
        localeTags[l],
        `${siteUrl}${localizedPath(l, path) === "/" ? "" : localizedPath(l, path)}`,
      ]),
    );
    if (indexableLocales.includes("en")) {
      languages["x-default"] =
        `${siteUrl}${localizedPath("en", path) === "/" ? "" : localizedPath("en", path)}`;
    }
    for (const locale of indexableLocales) {
      entries.push({
        url: `${siteUrl}${localizedPath(locale, path) === "/" ? "" : localizedPath(locale, path)}`,
        languages,
      });
    }
  }
  return entries;
}
