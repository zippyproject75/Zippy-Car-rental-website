# Analytics & KPI Tracking

**Date:** 2026-12-15

## Stack (implemented)

- **GA4** via `src/components/analytics/GoogleAnalytics.tsx` +
  `src/lib/analytics.ts`. Requires `NEXT_PUBLIC_GA_MEASUREMENT_ID` (format
  `G-XXXXXXXXXX`). Loads only after consent (`zippy-analytics-consent` in
  localStorage; consent banner via `AnalyticsConsentButton` in footer).
- **Vercel Analytics** (`@vercel/analytics`) — pageviews/Web Vitals.
- **Google Search Console** — verification meta via
  `GOOGLE_SITE_VERIFICATION` env var; sitemap auto-discovered at `/sitemap.xml`.
- **Bing Webmaster** — `BING_SITE_VERIFICATION` env var.

## GA4 events already instrumented

| Event | Fired when | Params |
|---|---|---|
| `page_view` | route change (trackable paths only) | — |
| `view_item_list` | `/cars` viewed | item_list_name, locale, item_count |
| `view_item` | car detail viewed | item_id, item_name, locale |
| `contact_click` | phone/WhatsApp/email/directions clicked | contact_method, cta_location, item_id? |
| `begin_checkout` | enquiry form started | cta_location, item_id? |
| `generate_lead` | enquiry submitted | lead_channel (account_api/whatsapp), item_id?, package_code? |

PII is stripped (`FORBIDDEN_PII_KEYS`), private routes excluded.

## Search Console setup (owner)

1. Add property `https://www.zippycarrental.in` (Domain property preferred —
   covers all subdomains/protocols; needs DNS TXT at registrar).
2. Or URL-prefix property + HTML meta verification: set
   `GOOGLE_SITE_VERIFICATION=<content-value>` in deployment env.
3. Submit `https://www.zippycarrental.in/sitemap.xml`.
4. Request indexing for `/`, `/cars`, top car pages, `/locations`, `/guides`.

## KPI checklist (review monthly)

**Search Console**
- [ ] Total clicks / impressions / CTR / avg position (brand vs non-brand split)
- [ ] Top queries — are "car rental in pune" / "self drive car rental pune" appearing?
- [ ] Top pages — homepage vs /cars vs car pages vs guides
- [ ] Indexing report — any important pages excluded? why?
- [ ] Core Web Vitals report (field data, real users)

**GA4**
- [ ] Organic sessions trend
- [ ] `generate_lead` count + `lead_channel` split
- [ ] `contact_click` by method (WhatsApp vs phone)
- [ ] Landing pages → enquiry conversion rate
- [ ] Guide page engagement (scroll/time if enabled)

**Local**
- [ ] GBP: calls, direction requests, website clicks, reviews
- [ ] Citation NAP consistency spot-checks

**Targets (directional, not guarantees)**
- Page 1 for "self drive car rental pune" within 3–6 months of indexing
- Brand queries ("zippy car rental") → position 1
- Non-brand informational queries → guides earning impressions by month 4–6
- Organic → enquiry conversion baseline established in month 1, improved after CRO pass
