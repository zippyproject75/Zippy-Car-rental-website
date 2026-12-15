# Content Strategy — Guides & Articles

**Date:** 2026-12-15
**System:** `frontend/src/data/guides.ts` → routes `/guides` and `/guides/[slug]`
(EN `/hi` `/mr` via next-intl). Article + FAQPage + BreadcrumbList JSON-LD.
Indexability gated by `status: "approved"` + copy review.

## Editorial rules (non-negotiable)

1. Every factual claim must trace to `src/data/legal/*`, `src/data/site.ts`,
   `src/data/cars.ts`, or owner confirmation. No invented prices, distances
   stated as "approx.", policies quoted from Terms.
2. Each guide: unique title/description per locale, intro, 4–8 sections,
   optional FAQ block, internal links to `/cars`, `/locations`, `/book`,
   `/calculator`, sibling guides.
3. No thin pages — a guide ships only when it answers the query completely.
4. EN/HI/MR all authored; no machine translation.
5. Images: use real fleet photos (`/images/cars/*`) or none — no stock filler.

## Published (2026-12-15)

| Slug | Target intent | Keywords |
|---|---|---|
| `self-drive-car-rental-pune-guide` | Commercial-investigation → conversion | self drive car rental in pune (guide), how to rent a self drive car in pune, car rental pune guide |
| `documents-required-self-drive-car-rental` | Question/pre-purchase | documents required for self drive car rental, car rental eligibility india |

## Publishing plan (priority order)

| # | Guide | Intent | Status |
|---|---|---|---|
| 3 | Pune to Lonavala road trip guide | Informational + brand | Planned |
| 4 | Pune to Mahabaleshwar road trip guide | Informational + brand | Planned |
| 5 | Pune to Lavasa road trip guide | Informational + brand | Planned |
| 6 | Pune to Alibaug road trip guide | Informational + brand | Planned |
| 7 | Self drive vs chauffeur-driven rental in Pune | Commercial investigation | Planned |
| 8 | Hatchback vs SUV vs 7-seater: which Zippy car for your trip | Commercial investigation | Planned — links to all 5 car pages |
| 9 | What affects self-drive car rental price in Pune | Price research | **Blocked** — needs owner-approved rate logic |
| 10 | Weekend car rental Pune: how to plan | Commercial | Planned |
| 11 | Safe road trip checklist from Pune | Informational | Planned |
| 12 | Monthly / long-term self-drive rental Pune | Commercial | **Blocked** — owner confirm offering |

## Road-trip guide template

Each trip guide should contain: route overview (approx. distance/time, marked
approximate), why self-drive suits it, which Zippy vehicle fits (link to
`/cars/<slug>`), kilometre-allowance math (300 km/day — show it honestly),
booking CTA, 2–3 FAQs (best season, tolls, pickup timing). Verify distances
against current road conditions before publishing.

## Measurement

Per guide, in GSC: impressions, clicks, CTR, avg position for target queries;
in GA4: `view_item`-adjacent pageviews, `contact_click`, `generate_lead` from
guide CTAs (`cta_location` param). Review quarterly; refresh guides when terms,
fleet or prices change.
