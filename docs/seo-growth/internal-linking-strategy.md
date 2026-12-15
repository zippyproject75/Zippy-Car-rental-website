# Internal Linking Strategy

**Date:** 2026-12-15

## Architecture (hub → spoke)

```
/ (hub: brand + core Pune intent)
 ├── /cars ──► /cars/<slug> ×5 ──► /book?car=<slug>
 ├── /locations ──► /locations/<branch> ×3
 ├── /how-it-works ──► /cars, /locations, /book
 ├── /calculator ──► /cars, /book
 ├── /guides ──► /guides/<slug> ──► /cars/*, /locations/*, /book
 ├── /faq ──► /contact, /terms-and-conditions
 └── legal pages (linked from car pages + footer)
```

## Implemented links

- **Footer (all pages):** Home, Cars, Calculator, Locations, Enquiry, About,
  FAQ, **Guides** (added 2026-12-15), Contact, legal links.
- **Car detail pages:** breadcrumbs, pickup-branch links → `/locations/<id>`,
  related vehicles (`getRelatedCars`), policies links, booking CTA.
- **Location pages:** vehicles available, contact, enquiry.
- **Guides:** breadcrumbs, "back to guides", FAQ accordion + FAQPage schema,
  CTA → `/book`, sibling-guide cross-links, fleet link.
- **Homepage:** fleet grid → car pages, FAQ → `/faq`, process → `/how-it-works`.

## Anchor-text rules

1. Prefer descriptive, varied anchors: "Maruti Suzuki Ertiga rental in Pune",
   "our Undri pickup point", "self-drive guide".
2. Avoid sitewide exact-match anchors — footer/nav use brand + section names.
3. Every commercial page should be reachable in ≤3 clicks from `/`.
4. Guides link *to* commercial pages with intent-matched anchors
   (e.g., "browse the Ertiga"), never the reverse with keyword-stuffed anchors.

## Breadcrumbs

`BreadcrumbList` JSON-LD emitted on: `/cars`, `/cars/<slug>`, `/faq`,
`/locations*`, `/guides`, `/guides/<slug>` — matches the visible `Breadcrumbs`
component. Keep them in sync when adding pages.

## Orphan prevention checklist (for every new page)

- [ ] In `allPublicPaths()` (sitemap)
- [ ] In `isPathContentIndexable()`
- [ ] Linked from at least one parent/index page
- [ ] Breadcrumb JSON-LD where hierarchical
- [ ] Footer or nav link if top-level
