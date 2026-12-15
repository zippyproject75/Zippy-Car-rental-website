# Local SEO Strategy — Pune

**Date:** 2026-12-15
**Business:** Zippy Car Rental · +91 99212 08410 (phone & WhatsApp, confirmed)
**Branches (confirmed addresses):**
1. Khadi Machine Chowk, Pune 411048
2. Ganga Dham, Pune 411048
3. Undri, Pune 411060

## Verified vs pending facts

| Fact | Status |
|---|---|
| Business name "Zippy Car Rental" | Confirmed |
| Primary phone / WhatsApp +91 99212 08410 | Confirmed (`site.ts`) |
| 3 branch addresses | Confirmed (`site.ts`) |
| Legal business name | **Pending — owner input** |
| Business email | Pending (legacy value unconfirmed) |
| Branch hours | **Pending — owner input** |
| Grievance contact | **Pending — owner input** |
| Google Business Profile | **Not claimed/verified — owner action** |

`AutoRental` schema is emitted per branch only when the address is confirmed —
currently all 3 qualify in production builds. No hours, geo-coordinates, ratings
or review counts are emitted because they are unconfirmed. This is deliberate:
Google guidelines prohibit fabricated LocalBusiness attributes.

## Google Business Profile — owner action plan

1. Claim/verify the primary profile at the strongest branch (recommend Undri —
   411060 covers west Pune demand, or Khadi Machine Chowk for central Pune;
   owner decides which is the "head" listing).
2. **Category:** "Car rental agency" (primary). Secondary: "Self-drive car
   rental" is not a GBP category — use attributes/services text instead.
3. **Name:** exactly "Zippy Car Rental" — no keyword stuffing in the name.
4. **Description (draft for owner approval):**
   > Zippy Car Rental offers self-drive car hire in Pune, Maharashtra. Choose
   > from our Maruti Suzuki fleet — Fronx, Brezza, Baleno, Ertiga and XL6 — with
   > pickup at Khadi Machine Chowk, Ganga Dham and Undri, plus doorstep delivery
   > options. Enquire on WhatsApp or call +91 99212 08410.
5. **Branches:** create separate profiles ONLY for branches that are genuine,
   staffed pickup points with distinct addresses. Do not create profiles for
   service areas or unstaffed spots — that violates GBP guidelines.
6. **Photos:** real photos of each vehicle (use the site's `/images/cars/*`
   images — they are the actual fleet), branch exteriors, keys/handover.
7. **Services list:** Self-drive car rental, compact SUV rental, 7-seater MPV
   rental, doorstep delivery (₹200 one-side — only if confirmed).
8. **Website link:** https://www.zippycarrental.in
9. **Hours:** add only after owner confirms real hours.

## Review generation (ethical)

- Ask EVERY customer after a successful rental — never only happy ones.
- Simple ask: "If your trip went well, a Google review helps other Pune drivers
  find us." Send the direct GBP review link.
- **Never:** buy reviews, offer incentives for positive reviews, review-gate
  (filtering unhappy customers before the ask), or fabricate review schema.
- Respond to every review within 48h, professionally, including negatives.

## Citation consistency (NAP)

Keep identical everywhere: **Zippy Car Rental · +91 99212 08410 ·
Pune, Maharashtra**. Priority directories:

1. Google Business Profile (above)
2. Justdial
3. Sulekha
4. IndiaMART / TradeIndia (if B2B relevant)
5. Bing Places
6. Facebook Business page
7. Local Pune business directories / society notice boards (Undri, Kothrud,
   Hadapsar community groups — online, not spam)

Submit manually; do not automate mass submissions.

## On-site local signals (already implemented)

- NAP in footer/contact, branch pages with postal addresses
- `AutoRental` + `Organization` schema with consistent `@id`s
- Area-served = Pune; availableLanguage EN/HI/MR
- Location pages indexable only with confirmed addresses

## Local rank tracking

Track monthly (manual or GSC):
- "car rental in pune", "self drive car rental pune" — organic position
- "car rental undri", "car rental khadi machine chowk", "car rental ganga dham"
- GBP: calls, direction requests, website clicks, reviews count
