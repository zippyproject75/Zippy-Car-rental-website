# Keyword → Page Map (Master)

**Date:** 2026-12-15 · **Status legend:** ✅ live & indexable-gated · 🟡 live but
indexability pending owner facts · 🔜 proposed

Priority: **P1** core Pune rental intent · **P2** category/commercial ·
**P3** local/model long-tail · **P4** informational.

## Core pages

| Keyword cluster | Primary keyword | Target URL | Page type | Priority | Status |
|---|---|---|---|---|---|
| Broad Pune rental | car rental in Pune | `/` (en), `/hi`, `/mr` | Homepage | P1 | ✅ |
| Self-drive Pune | self drive car rental in Pune | `/` | Homepage | P1 | ✅ |
| Fleet browse | self drive cars in Pune | `/cars` | Listing | P1 | ✅ |
| Process | how self drive car rental works | `/how-it-works` | Guide page | P2 | ✅ |
| Pricing estimate | car rental fare calculator Pune | `/calculator` | Tool | P2 | ✅ |
| Pickup points | car rental pickup locations Pune | `/locations` | Listing | P1 | ✅ |
| Q&A | car rental FAQ Pune | `/faq` | FAQ | P2 | ✅ gated on approved FAQs |
| Enquiry | book / rental enquiry | `/book` | Form — **noindex** | — | ✅ excluded |
| Company | about Zippy Car Rental | `/about` | About | P3 | 🟡 pending owner story |
| Contact | contact Zippy Car Rental | `/contact` | Contact | P2 | 🟡 pending confirmed details |
| Support | support / grievance | `/support` | Support | P3 | check indexability |
| Legal | terms, privacy, cancellation, cookie, copyright | `/<slug>` | Legal | P4 | gated per doc approval |

## Vehicle category pages

| Cluster | Primary keyword | Target | Status |
|---|---|---|---|
| Compact SUV | SUV rental in Pune | `/cars/fronx`, `/cars/brezza` | ✅ (2 pages share intent — differentiated by model, acceptable) |
| Hatchback | hatchback rental in Pune | `/cars/baleno` | ✅ |
| 7-seater / family | 7 seater car rental Pune, family car rental Pune | `/cars/ertiga-1`, `/cars/xl6` | ✅ |
| Sedan / automatic / luxury | — | — | ❌ not supported by fleet; do not create |

## Vehicle model pages (all `/cars/<slug>`)

| Model | Primary keyword | Status |
|---|---|---|
| Fronx | Fronx on rent in Pune | ✅ indexable |
| Brezza | Brezza on rent in Pune | ✅ indexable |
| Baleno | Baleno rental Pune | ✅ indexable |
| Ertiga (Vehicle 1) | Ertiga on rent in Pune | ✅ indexable |
| XL6 (Vehicle 2) | XL6 rental Pune | ✅ indexable |

## Location pages (only confirmed branches)

| Branch | URL | Primary keyword | Status |
|---|---|---|---|
| Khadi Machine Chowk | `/locations/khadi-machine-chowk` | car rental Khadi Machine Chowk Pune | ✅ gated on confirmed address |
| Ganga Dham | `/locations/ganga-dham` | car rental Ganga Dham Pune | ✅ |
| Undri | `/locations/undri` | self drive car rental Undri Pune | ✅ |

Neighbourhood terms (Kothrud, Hinjawadi, Viman Nagar, Baner, Wakad, Hadapsar,
Kondhwa, NIBM, Kharadi, Magarpatta, airport, railway station) → **no dedicated
pages yet**. Revisit only with owner confirmation of service + unique content.

## Guides (informational / commercial-investigation support)

| Guide | Primary keyword | Target | Priority | Status |
|---|---|---|---|---|
| Self-Drive Car Rental in Pune: Complete Guide | self drive car rental pune guide / how to rent | `/guides/self-drive-car-rental-pune-guide` | P4 | ✅ published |
| Documents & Eligibility for Self-Drive Car Rental | documents required for self drive car rental | `/guides/documents-required-self-drive-car-rental` | P4 | ✅ published |
| Pune→Lonavala / Mahabaleshwar / Lavasa / Alibaug road trip guides | pune to lonavala road trip etc. | `/guides/<slug>` | P4 | 🔜 planned — see content-strategy.md |
| Self drive vs chauffeur-driven | self drive vs driver car rental | guide or FAQ expansion | P4 | 🔜 planned |
| Best cars for weekend trips from Pune | best car for pune weekend trip | guide | P4 | 🔜 planned |

## Language mapping

Every indexable English path has `/hi` and `/mr` equivalents generated from the same
route tree. Guides content is fully localized in `src/data/guides.ts`. Hindi and
Marathi keyword variants map to the same page per locale — never create
locale-duplicate URLs.

## Cannibalization rules

1. `/` owns "car rental in pune" + "self drive car rental in pune".
2. `/cars` owns fleet/browse ("self drive cars in pune", category plural terms).
3. `/cars/<slug>` owns model terms only.
4. `/locations*` owns branch/local terms only.
5. `/guides/*` owns informational/question terms only — they must link *to* the
   commercial pages, never compete with them.
6. If GSC shows two pages splitting impressions for one query, consolidate intent
   to the higher-authority page and adjust titles/internal links.
