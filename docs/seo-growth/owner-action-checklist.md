# Owner Action Checklist — SEO Growth

Everything below requires the business owner (accounts, facts, approvals).
Nothing here is claimed complete until the owner acts. Ordered by impact.

## A. Facts to confirm (unblocks indexable pages)

- [ ] **Legal business name** → set in `src/data/site.ts` `legalName`
- [ ] **Business email** → confirm or correct `site.ts` `contacts.email`
- [ ] **Branch operating hours** for all 3 branches → `site.ts` `branches[].hours`
      (also enables `openingHours` in AutoRental schema later)
- [ ] **Grievance/privacy contact** → `site.ts` `contacts.grievanceContact`
      (required for privacy policy completeness)
- [ ] **Alternate phone** +91 92843 06071 → confirm or remove (`alternatePhone`)
- [ ] **About page story** → `site.ts` `aboutStory` (unblocks `/about` indexing)
- [ ] **Vehicle descriptions/variants/years** for all 5 units → `cars.ts`
      pending fields (unique content for car pages + Ertiga Vehicle 2 check)
- [ ] **Policy FAQs** (documents, eligibility, deposit, fuel, mileage,
      cancellation) → `faqs.ts` `needs-owner` entries; several already covered
      by terms — confirm then approve

## B. Search Console & Analytics (accounts)

- [ ] Create/verify Google Search Console property (Domain or URL-prefix)
- [ ] Set `GOOGLE_SITE_VERIFICATION` env var → redeploy
- [ ] Submit `https://www.zippycarrental.in/sitemap.xml`
- [ ] Create GA4 property, set `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- [ ] Set `BING_SITE_VERIFICATION` (optional)
- [ ] Confirm cookie/consent banner wording is acceptable (GA4 is
      consent-gated; India DPDP Act awareness advised)

## C. Google Business Profile

- [ ] Claim primary profile; verify ownership (postcard/phone/video)
- [ ] Category "Car rental agency"; add services, photos (real fleet images),
      website link, phone +91 99212 08410
- [ ] Decide head branch (recommend Undri or Khadi Machine Chowk)
- [ ] Create separate branch profiles ONLY for genuinely staffed locations
- [ ] Add real operating hours once confirmed
- [ ] Start review-request habit after every rental (see local-seo-strategy.md)

## D. Business decisions that gate content

- [ ] Monthly/long-term rentals offered? → unlocks `/guides` + possible landing page
- [ ] Airport / railway station pickup offered? → unlocks location content
- [ ] Doorstep delivery coverage & fee → confirm ₹200 one-side claim site-wide
- [ ] Automatic vehicles planned? → unlocks "automatic car rental Pune" cluster
- [ ] Sedan/luxury additions? → unlocks category pages
- [ ] Approved public rate card or price ranges? → unlocks "prices in Pune"
      content and price hooks (currently "price on request" by design)

## E. Content & marketing

- [ ] Review the two published guides for factual accuracy (they quote Terms)
- [ ] Provide 5–10 real customer testimonials (with permission) for Reviews section
- [ ] Approve outreach to 3–5 Pune travel blogs (template in
      link-building-strategy.md)
- [ ] Claim/complete Justdial, Sulekha, Bing Places, Facebook citations
- [ ] Decide on YouTube channel for fleet videos (future video SEO)

## F. Ongoing

- [ ] Monthly GSC + GA4 review against analytics-and-kpi-tracking.md checklist
- [ ] Quarterly content refresh (terms, fleet, guides)
- [ ] Never buy links/reviews; never fabricate business facts
