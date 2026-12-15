# Technical SEO Validation

**Date:** 2026-12-15 · Verified against `frontend/src/` code.

## Implemented & verified in code

| Check | Implementation | Status |
|---|---|---|
| Titles/descriptions | `buildMetadata()` in `src/lib/seo.ts` — every page supplies unique title + description via `Meta.*` messages or guide data | ✅ |
| Canonical URLs | `alternates.canonical` = `absoluteUrl(localizedPath(locale, path))` — locale-correct | ✅ |
| hreflang | `alternates.languages` en/hi/mr + `x-default`, only for indexable locales; mirrored in sitemap `alternates.languages` | ✅ |
| Robots meta | index/follow only when `env.isProduction && siteUrl && contentIndexable` | ✅ env-gated |
| robots.txt | `src/app/robots.ts` — allow all, sitemap on canonical origin | ✅ |
| sitemap.xml | `src/app/sitemap.ts` — dynamic, all indexable public paths × locales, xhtml alternates | ✅ incl. guides |
| 404 | `app/[locale]/not-found.tsx` + root `not-found.tsx` | ✅ |
| Redirects | apex → www handled at infra/env (`env.ts` normalises `zippycarrental.in` → `www.`); HTTP→HTTPS required in production | ✅ |
| HTML lang | `<html lang={localeTags[locale]}>` in `[locale]/layout.tsx` | ✅ |
| Structured data | Organization, WebSite, AutoRental×branches, BreadcrumbList, FAQPage, Product/Car (+Offer w/ approved prices only), Article (guides) — all in `src/lib/jsonld.ts`, emitted via `<JsonLd>` | ✅ |
| Private routes | `/book`, auth, account, admin — `isPathContentIndexable` returns false for `/book`; auth pages use `forceNoindex`/are outside public paths | ✅ |
| Images | next/image via `CarMedia`; descriptive localized alt text in `cars.ts`; OG image defaults | ✅ |
| Fonts | `next/font/google` Inter/Manrope/Noto Devanagari, `display: swap` | ✅ |
| Analytics | consent-gated GA4 (`analytics.ts`), PII key stripping, private-route exclusion; Vercel Analytics | ✅ |
| GSC/Bing verification | `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` env → `verification` metadata | ✅ ready, needs env values |
| Indexability gates | `isIndexable()` requires production env + approved copy review + per-path content approval (`about`, `contact`, legal docs, car `indexable` flag) | ✅ |

## How to validate post-deploy

```bash
# Build + checks
cd frontend && pnpm check   # format, lint, typecheck, unit tests, build

# Manual checks on https://www.zippycarrental.in
# - /sitemap.xml returns 200, contains /guides/* and locale alternates
# - /robots.txt references sitemap
# - View source: canonical, hreflang links, ld+json blocks
# - Rich Results Test on /, /cars/brezza, /faq, /guides/*
# - Lighthouse mobile on / and a car page
```

## Known limitations / watch items

- `/about` and `/contact` stay noindex until owner confirms story/contact facts
  (`site.ts` pending flags) — intentional, do not force-index.
- Vehicle descriptions/variants/years are `pending` — pages render specs that
  are confirmed only; descriptions appear when owner supplies them.
- Ertiga Vehicle 2 record: verify live catalog (`getPublicCars()`) — DB may
  hold more units than the static fallback.
- GA4 requires `NEXT_PUBLIC_GA_MEASUREMENT_ID`; GSC requires
  `GOOGLE_SITE_VERIFICATION` — set in deployment env.
- Guides are statically generated (`dynamicParams=false`); new guides need a
  rebuild/deploy — fine for this content cadence.
- `how-it-works` page has hardcoded English body copy across locales — a
  pre-existing i18n gap; flagged for a future content pass, not an SEO blocker
  since hi/mr variants exist and copyReview is approved.
