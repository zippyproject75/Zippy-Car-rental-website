# Keyword Research — Zippy Car Rental (Pune)

**Date:** 2026-12-15
**Method:** Search-intent mapping from the business model, competitor landing pages
(MyChoize, Myles, Zymo, GoWheelo), Google autocomplete/related-search patterns for the
Pune self-drive segment, and the existing `docs/seo/keyword-map.md`.

> **Verification note:** No Search Console, Keyword Planner or paid keyword tool data
> was available for this research. All volume/difficulty figures are **unverified
> estimates** and are deliberately omitted rather than fabricated. Re-run this
> research with real GSC query data after 4–8 weeks of indexing.

## 1. Primary transactional cluster (P1)

| Keyword | Intent | Est. volume | Priority |
|---|---|---|---|
| car rental in Pune | Commercial | High (unverified) | P1 |
| self drive car rental in Pune | Commercial | High (unverified) | P1 |
| self drive cars in Pune | Commercial | Medium-High | P1 |
| rent a car in Pune / car on rent in Pune | Commercial | Medium | P1 |
| car hire in Pune / self drive car hire Pune | Commercial | Medium | P1 |
| car rental company Pune / rental cars Pune | Commercial | Medium | P1 |
| affordable car rental Pune / cheap car rental Pune | Commercial | Medium | P1 |
| car booking in Pune | Commercial | Medium | P2 |
| best car rental in Pune | Commercial investigation | Medium | P2 |

**Canonical targets:** homepage `/` owns the broad "car rental in Pune" and
"self-drive car rental in Pune" intents; `/cars` owns fleet/browse intent;
`/how-it-works`, `/calculator`, `/locations`, `/faq` own their specific intents.
Do **not** create `/car-rental-in-pune` or `/self-drive-car-rental-pune` doorway pages —
the homepage already targets these terms in title, H1-adjacent copy and metadata.

## 2. Vehicle category cluster (P2 — only where inventory exists)

Fleet reality (verified in `src/data/cars.ts`): 2 compact SUVs (Fronx, Brezza),
1 hatchback (Baleno), 2 seven-seat MPVs (Ertiga ×2 units as ertiga-1/xl6 — see note).

| Keyword | Target | Status |
|---|---|---|
| SUV rental in Pune / SUV on rent in Pune | `/cars/fronx`, `/cars/brezza` | Supported |
| compact SUV rental Pune | `/cars/fronx`, `/cars/brezza` | Supported |
| hatchback rental in Pune / hatchback on rent in Pune | `/cars/baleno` | Supported |
| 7 seater car rental Pune / family car rental Pune | `/cars/ertiga-1`, `/cars/xl6` | Supported (MPV) |
| sedan rental in Pune | — | **Not supported** — no sedans in fleet; do not target |
| automatic car rental Pune | — | **Not supported** — all units are manual; do not target |
| luxury car rental Pune | — | Not supported |

> Note: `cars.ts` lists five records (Fronx, Brezza, Baleno, Ertiga Vehicle 1,
> XL6 Vehicle 2). Ertiga appears once in the file with `unitNumber: 1`; the plan
> references "Ertiga Vehicle 2" — verify live catalog via `getPublicCars()` before
> writing copy that claims two Ertigas.

## 3. Individual model cluster (P3)

| Keyword | Target URL |
|---|---|
| Fronx on rent in Pune / Maruti Fronx rental Pune | `/cars/fronx` |
| Brezza on rent in Pune / Maruti Brezza self drive Pune | `/cars/brezza` |
| Baleno rental Pune / Baleno on rent Pune | `/cars/baleno` |
| Ertiga on rent in Pune / Ertiga rental Pune | `/cars/ertiga-1` |
| XL6 rental Pune / XL6 on rent Pune | `/cars/xl6` |

Vehicle pages already carry model names in titles/H1/specs; ensure descriptions stay
unique per unit (Vehicle 1 vs Vehicle 2 distinction pending owner content).

## 4. Local / neighbourhood cluster (P3 — gated)

Branches: Khadi Machine Chowk (411048), Ganga Dham (411048), Undri (411060).
These three pages exist at `/locations/<branchId>` and are the only location pages
with confirmed addresses.

High-demand area terms seen across competitors (Kothrud, Hinjawadi, Viman Nagar,
Koregaon Park, Baner, Wakad, Hadapsar, Kondhwa, NIBM, Kharadi, Magarpatta,
"near Pune airport", "near Pune railway station") are **research targets only**.
A dedicated landing page is justified only if Zippy confirms service there AND the
page adds unique content (pickup/delivery terms, distance, local guidance). Until
then, mention service areas naturally inside the homepage, `/locations` and guides
copy — no doorway pages.

## 5. Commercial / modifier cluster (P2–P4)

| Keyword | Target | Notes |
|---|---|---|
| monthly car rental Pune / long term car rental Pune | `/guides/self-drive-car-rental-pune-guide` (guide section) + enquiry | Offer availability unconfirmed — do not promise monthly plans on-site until owner confirms |
| weekly car rental Pune / weekend car rental Pune | guides + `/cars` | Supported via arbitrary date ranges in enquiry |
| airport car rental Pune | `/locations` + guide | Airport pickup unconfirmed — verify before targeting |
| car rental without driver Pune | homepage/about copy | Self-drive IS the product — safe to say "no driver included" |
| car rental for road trip Pune | guides | Supported |
| car rental prices Pune / how much does self drive car rental cost | `/calculator`, guides | Calculator exists; prices confirmed per enquiry |

## 6. Question cluster (P4 — FAQ + guides)

Mapped to existing FAQ/guides rather than new pages:

- "documents required for self drive car rental" → `/guides/documents-required-self-drive-car-rental`
- "is a driving licence required" → same guide + `/faq`
- "is a security deposit required" → same guide + `/faq`
- "how much does it cost" → `/calculator` + guide FAQ + `/faq`
- "can I rent for one day / weekend" → guide FAQ
- "can I travel outside Pune" → guide FAQ
- "what happens if the car is damaged" → `/terms-and-conditions` + guide FAQ
- "how does pickup and return work" → `/how-it-works`

## 7. Hindi cluster (hi locale `/hi/*`)

| Keyword | Target |
|---|---|
| पुणे में कार रेंटल / पुणे में सेल्फ ड्राइव कार | `/hi` homepage |
| पुणे में किराये पर कार | `/hi` homepage |
| पुणे में कार कैसे किराये पर लें | `/hi/how-it-works`, `/hi/guides/self-drive-car-rental-pune-guide` |
| पुणे में सस्ते में कार रेंटल (budget phrasing) | homepage copy — only if pricing supports it |

## 8. Marathi cluster (mr locale `/mr/*`)

| Keyword | Target |
|---|---|
| पुण्यात कार भाड्याने / पुण्यात सेल्फ ड्राइव्ह कार | `/mr` homepage |
| पुण्यात गाडी भाड्याने | `/mr` homepage |
| पुण्यात कार रेंटल कसा घ्यावा | `/mr/how-it-works`, `/mr/guides/*` |

Translations in guides are authored (not machine-translated) and reviewed for
natural phrasing; they are marked `approved` in `src/data/guides.ts`.

## 9. Brand & competitor-investigation cluster

| Keyword | Notes |
|---|---|
| Zippy Car Rental / Zippy car rental Pune | Brand — homepage + Organization schema |
| Zippy vs MyChoize / best self drive car rental Pune | Comparison intent — no dedicated page yet; revisit if review volume grows |
| mychoize alternative pune | Competitor-investigation — low priority, monitor only |

## 10. Keywords explicitly NOT targeted

- chauffeur-driven / driver included rentals — service not offered
- automatic transmission rentals — no automatic units
- sedan rentals — no sedans
- luxury rentals — no luxury units
- "car rental near me" as a page — handled by Google Business Profile, not a landing page
