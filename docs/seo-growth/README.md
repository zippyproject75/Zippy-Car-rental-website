# Zippy Car Rental — SEO Growth Documentation

**Domain:** https://www.zippycarrental.in
**Market:** Pune, Maharashtra, India
**Model:** Self-drive car rental (5 Maruti Suzuki units)
**Locales:** English (`/`), Hindi (`/hi`), Marathi (`/mr`)
**Last updated:** 2026-12-15

This folder is the living SEO growth system for Zippy Car Rental. It sits on top of
the earlier audit in `docs/seo/` (technical audit, initial keyword map,
implementation plan, Google Business Profile and Search Console guides) and records
what was implemented in code, what is verified, and what still requires the business
owner.

## Documents

| File | Purpose |
|---|---|
| `keyword-research.md` | Keyword clusters, search intent, language coverage (EN/HI/MR), verification status |
| `keyword-mapping.md` | Master keyword → target page map with priorities and cannibalization rules |
| `competitor-analysis.md` | Competitor landscape (MyChoize, Myles, Zymo, GoWheelo, Zoomcar, Revv) and opportunities |
| `local-seo-strategy.md` | Google Business Profile, reviews, citations, branch strategy |
| `content-strategy.md` | Guides/blog publishing plan and editorial rules |
| `internal-linking-strategy.md` | Site architecture, anchor-text rules, breadcrumbs |
| `link-building-strategy.md` | Ethical off-page plan: directories, travel blogs, partnerships |
| `technical-seo-validation.md` | What is implemented in code and how to verify it |
| `analytics-and-kpi-tracking.md` | GA4 events, GSC setup, reporting checklist |
| `owner-action-checklist.md` | Everything only the owner can do, in priority order |

## What is implemented in code (verified)

- `frontend/src/lib/seo.ts` — single metadata builder: unique titles/descriptions,
  canonical URLs, hreflang for en/hi/mr + `x-default`, Open Graph, Twitter cards,
  environment-gated indexability.
- `frontend/src/lib/jsonld.ts` — Organization, WebSite, AutoRental (per confirmed
  branch), BreadcrumbList, FAQPage, Product/Car offers (approved prices only),
  Article (guides).
- `frontend/src/app/sitemap.ts` + `src/lib/routes.ts` — dynamic sitemap with
  per-locale alternates; only indexable public pages.
- `frontend/src/app/robots.ts` — crawl allowed, sitemap advertised on canonical origin.
- `frontend/src/app/[locale]/layout.tsx` — `lang` attribute, GSC/Bing verification
  via `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` env vars.
- `frontend/src/lib/analytics.ts` + `GoogleAnalytics` — consent-gated GA4 with
  PII sanitisation and private-route exclusion.
- `frontend/src/data/guides.ts` + `src/app/[locale]/guides/` — editorial guides
  system (index + article pages, Article + FAQPage schema, sitemap inclusion).

## Hard rules for this system

1. No fabricated metrics — keyword volumes, rankings and competitor data are marked
   as estimates or sourced.
2. No doorway pages — one canonical target per search intent.
3. No invented business facts — prices, hours, deposits and coverage come only from
   `src/data/` confirmed facts or owner confirmation.
4. No fake reviews, ratings, or review schema.
5. Guides publish only when content is genuinely useful and factually grounded.
