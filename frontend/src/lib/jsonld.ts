import { packagePricing, pricingConfig } from "@/data/pricing";
import { site } from "@/data/site";
import { localeTags, type Locale } from "@/i18n/routing";
import { env } from "@/lib/env";
import { displayRate } from "@/lib/pricing";
import { localizedPath } from "@/lib/routes";
import type { Car } from "@/types/car";
import type { Branch } from "@/types/site";

export type JsonLd = Record<string, unknown>;

type SchemaContext = {
  isProduction: boolean;
  siteUrl: string | undefined;
};

function defaultContext(): SchemaContext {
  return { isProduction: env.isProduction, siteUrl: env.siteUrl };
}

function fullUrl(siteUrl: string, locale: Locale, path: string): string {
  const lp = localizedPath(locale, path);
  return lp === "/" ? siteUrl : `${siteUrl}${lp}`;
}

function orgId(siteUrl: string): string {
  return `${siteUrl}/#organization`;
}

function websiteId(siteUrl: string): string {
  return `${siteUrl}/#website`;
}

function branchId(siteUrl: string, id: string): string {
  return `${siteUrl}/locations/${id}#autorental`;
}

/**
 * Structured data is emitted only with a confirmed production origin and only from
 * verified facts that are also visible on the page. No ratings, reviews, prices,
 * coordinates or opening hours are ever fabricated.
 */
export function organizationJsonLd(ctx: SchemaContext = defaultContext()): JsonLd | null {
  if (!ctx.isProduction || !ctx.siteUrl) return null;
  const data: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": orgId(ctx.siteUrl),
    name: site.name,
    url: ctx.siteUrl,
    description:
      "Self-drive car rental service in Pune, Maharashtra, India. Offers Maruti Suzuki vehicles with doorstep delivery options.",
    address: {
      "@type": "PostalAddress",
      addressLocality: site.city,
      addressRegion: site.region,
      addressCountry: site.country,
    },
    areaServed: {
      "@type": "City",
      name: site.city,
    },
    availableLanguage: ["English", "Hindi", "Marathi"],
  };
  const phone = site.contacts.primaryPhone;
  if (phone.status === "confirmed") {
    data.contactPoint = {
      "@type": "ContactPoint",
      telephone: phone.value.e164,
      contactType: "customer service",
      areaServed: site.city,
      availableLanguage: ["English", "Hindi", "Marathi"],
    };
  }
  if (site.contacts.email.status === "confirmed" && site.contacts.email.value) {
    data.email = site.contacts.email.value;
  }
  if (site.brand.logo.status === "confirmed") {
    data.logo = {
      "@type": "ImageObject",
      url: `${ctx.siteUrl}${site.brand.logo.value.src}`,
      width: site.brand.logo.value.width,
      height: site.brand.logo.value.height,
    };
  }
  return data;
}

function buildAutoRentalBranch(branch: Branch, locale: Locale, siteUrl: string): JsonLd | null {
  if (branch.address.status !== "confirmed") return null;
  const phone =
    branch.phone.status === "confirmed"
      ? branch.phone.value.e164
      : site.contacts.primaryPhone.status === "confirmed"
        ? site.contacts.primaryPhone.value.e164
        : undefined;

  const data: JsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    "@id": branchId(siteUrl, branch.id),
    name: `${site.name} — ${branch.name[locale]}`,
    url: fullUrl(siteUrl, locale, `/locations/${branch.id}`),
    description: `Self-drive car rental pickup location at ${branch.name.en} in ${site.city}, ${site.region}. Fleet includes Maruti Suzuki vehicles with doorstep delivery available.`,
    parentOrganization: { "@id": orgId(siteUrl) },
    address: {
      "@type": "PostalAddress",
      streetAddress: branch.address.value.lines.join(", "),
      addressLocality: branch.address.value.locality,
      postalCode: branch.address.value.postalCode,
      addressRegion: site.region,
      addressCountry: site.country,
    },
    areaServed: {
      "@type": "City",
      name: site.city,
    },
    availableLanguage: ["English", "Hindi", "Marathi"],
  };

  if (phone) data.telephone = phone;
  if (site.brand.logo.status === "confirmed") {
    data.image = `${siteUrl}${site.brand.logo.value.src}`;
  }
  return data;
}

export function autoRentalJsonLd(
  locale: Locale = "en",
  ctx: SchemaContext = defaultContext(),
): JsonLd[] {
  if (!ctx.isProduction || !ctx.siteUrl) return [];
  const siteUrl = ctx.siteUrl;
  return site.branches.flatMap((b) => {
    const entry = buildAutoRentalBranch(b, locale, siteUrl);
    return entry ? [entry] : [];
  });
}

export function localBusinessJsonLd(
  branch: Branch,
  locale: Locale = "en",
  ctx: SchemaContext = defaultContext(),
): JsonLd | null {
  if (!ctx.isProduction || !ctx.siteUrl) return null;
  return buildAutoRentalBranch(branch, locale, ctx.siteUrl);
}

export function breadcrumbJsonLd(
  items: { name: string; url: string }[],
  ctx: SchemaContext = defaultContext(),
): JsonLd | null {
  if (!ctx.isProduction || !ctx.siteUrl || items.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function faqPageJsonLd(
  faqs: { question: string; answer: string }[],
  ctx: SchemaContext = defaultContext(),
): JsonLd | null {
  if (!ctx.isProduction || !ctx.siteUrl || faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function webSiteJsonLd(
  locale: Locale = "en",
  ctx: SchemaContext = defaultContext(),
): JsonLd | null {
  if (!ctx.isProduction || !ctx.siteUrl) return null;
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": websiteId(ctx.siteUrl),
    name: site.name,
    url: fullUrl(ctx.siteUrl, locale, "/"),
    description:
      "Self-drive car rental service in Pune, Maharashtra, India. Browse available Maruti Suzuki vehicles and send rental enquiries.",
    inLanguage: localeTags[locale],
    publisher: { "@id": orgId(ctx.siteUrl) },
  };
}

function resolveApprovedOfferPrice(car: Pick<Car, "id" | "rentalPricing">): {
  price: number;
  unitText: string;
} | null {
  if (car.rentalPricing) {
    const approved12h = car.rentalPricing.find(
      (p) => p.packageCode === "12-hour" && p.pricingStatus === "APPROVED" && p.amountInr !== null,
    );
    if (approved12h?.amountInr !== null && approved12h?.amountInr !== undefined) {
      return { price: Number(approved12h.amountInr), unitText: "12-hour package" };
    }
    const approvedHourly = car.rentalPricing.find(
      (p) => p.packageCode === "hourly" && p.pricingStatus === "APPROVED" && p.amountInr !== null,
    );
    if (approvedHourly?.amountInr !== null && approvedHourly?.amountInr !== undefined) {
      return { price: Number(approvedHourly.amountInr), unitText: "hourly rate" };
    }
    return null;
  }

  const pkg12 = Object.hasOwn(packagePricing["12-hour"], car.id)
    ? packagePricing["12-hour"][car.id as keyof (typeof packagePricing)["12-hour"]]
    : null;
  if (pkg12) {
    return { price: pkg12.price, unitText: "12-hour package" };
  }

  const cfg = pricingConfig[car.id];
  const rate = cfg ? displayRate(cfg) : null;
  if (rate) {
    return { price: rate.amountInr, unitText: "hourly rate" };
  }
  return null;
}

export function carProductJsonLd(
  car: Pick<
    Car,
    | "id"
    | "displayName"
    | "make"
    | "model"
    | "slug"
    | "unitNumber"
    | "unitIdentifier"
    | "images"
    | "isAvailable"
    | "rentalPricing"
  > & { specs?: Car["specs"] },
  locale: Locale = "en",
  ctx: SchemaContext = defaultContext(),
): JsonLd | null {
  if (!ctx.isProduction || !ctx.siteUrl) return null;
  const carUrl = fullUrl(ctx.siteUrl, locale, `/cars/${car.slug}`);
  const unitLabel = car.unitIdentifier ?? (car.unitNumber ? `Vehicle ${car.unitNumber}` : null);
  const name = unitLabel ? `${car.displayName} — ${unitLabel}` : car.displayName;
  const imageUrl = car.images?.primary?.src
    ? car.images.primary.src.startsWith("http")
      ? car.images.primary.src
      : `${ctx.siteUrl}${car.images.primary.src}`
    : `${ctx.siteUrl}/opengraph-image`;

  const data: JsonLd = {
    "@context": "https://schema.org",
    "@type": ["Product", "Car"],
    "@id": `${carUrl}#vehicle`,
    name,
    image: imageUrl,
    description: `Self-drive rental of ${car.displayName} in Pune from Zippy Car Rental. Send an enquiry to check availability and rates.`,
    brand: {
      "@type": "Brand",
      name: car.make,
    },
    model: car.model,
    category: "Car Rental",
    url: carUrl,
    areaServed: {
      "@type": "City",
      name: site.city,
    },
  };

  if (car.specs) {
    if (car.specs.seats.status === "confirmed" && car.specs.seats.value !== null) {
      data.vehicleSeatingCapacity = car.specs.seats.value;
    }
    if (car.specs.fuel.status === "confirmed" && car.specs.fuel.value !== null) {
      data.fuelType = car.specs.fuel.value;
    }
    if (car.specs.transmission.status === "confirmed" && car.specs.transmission.value !== null) {
      data.vehicleTransmission = car.specs.transmission.value;
    }
    if (car.specs.bodyType.status === "confirmed" && car.specs.bodyType.value !== null) {
      data.bodyType = car.specs.bodyType.value;
    }
  }

  const approvedOffer = resolveApprovedOfferPrice(car);
  if (approvedOffer) {
    const offer: JsonLd = {
      "@type": "Offer",
      price: approvedOffer.price,
      priceCurrency: "INR",
      url: carUrl,
      description: `${approvedOffer.unitText} — final total and availability confirmed by Zippy Car Rental.`,
      seller: { "@id": orgId(ctx.siteUrl) },
    };
    if (car.isAvailable === true) {
      offer.availability = "https://schema.org/InStock";
    } else if (car.isAvailable === false) {
      offer.availability = "https://schema.org/OutOfStock";
    }
    data.offers = offer;
  }

  return data;
}

export function articleJsonLd(
  guide: {
    slug: string;
    publishedDate: string;
    updatedDate: string;
    content: {
      title: Record<Locale, string>;
      description: Record<Locale, string>;
    };
  },
  locale: Locale = "en",
  ctx: SchemaContext = defaultContext(),
): JsonLd | null {
  if (!ctx.isProduction || !ctx.siteUrl) return null;
  const url = fullUrl(ctx.siteUrl, locale, `/guides/${guide.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: guide.content.title[locale],
    description: guide.content.description[locale],
    datePublished: guide.publishedDate,
    dateModified: guide.updatedDate,
    inLanguage: localeTags[locale],
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@id": orgId(ctx.siteUrl) },
    publisher: { "@id": orgId(ctx.siteUrl) },
  };
}

/** Safe JSON serialisation for an inline <script type="application/ld+json">. */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
