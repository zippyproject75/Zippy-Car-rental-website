import { describe, expect, it } from "vitest";
import { cars } from "@/data/cars";
import { site } from "@/data/site";
import { isAnalyticsTrackablePath, sanitizeAnalyticsParams } from "@/lib/analytics";
import {
  autoRentalJsonLd,
  breadcrumbJsonLd,
  carProductJsonLd,
  faqPageJsonLd,
  localBusinessJsonLd,
  organizationJsonLd,
  serializeJsonLd,
  webSiteJsonLd,
} from "@/lib/jsonld";
import { buildMetadata } from "@/lib/seo";

const prodCtx = { isProduction: true, siteUrl: "https://www.zippycarrental.in" };

describe("buildMetadata", () => {
  it("emits canonical and hreflang alternates for indexable pages", () => {
    const meta = buildMetadata({
      locale: "hi",
      path: "/locations",
      title: "पुणे में पिकअप लोकेशन",
      description: "पुणे में पिकअप स्थान",
    });

    expect(meta.alternates?.canonical).toBe("http://localhost:3000/hi/locations");
    expect(meta.alternates?.languages).toEqual({
      "en-IN": "http://localhost:3000/locations",
      "hi-IN": "http://localhost:3000/hi/locations",
      "mr-IN": "http://localhost:3000/mr/locations",
      "x-default": "http://localhost:3000/locations",
    });
  });

  it("omits hreflang alternates for non-indexable pages", () => {
    const meta = buildMetadata({
      locale: "en",
      path: "/book",
      title: "Rental Enquiry",
      description: "Prepare an enquiry",
    });

    expect(meta.alternates?.canonical).toBe("http://localhost:3000/book");
    expect(meta.alternates?.languages).toBeUndefined();
  });

  it("supports contentIndexable override for DB-published vehicles", () => {
    const meta = buildMetadata({
      locale: "en",
      path: "/cars/swift-db-unit",
      title: "Swift Rental",
      description: "Swift in Pune",
      contentIndexable: true,
    });

    expect(meta.alternates?.languages).toHaveProperty("x-default");
  });
});

describe("jsonld structured data", () => {
  it("emits nothing outside production", () => {
    expect(organizationJsonLd({ isProduction: false, siteUrl: undefined })).toBeNull();
    expect(autoRentalJsonLd("en", { isProduction: false, siteUrl: "https://www.zippycarrental.in" })).toEqual([]);
  });

  it("emits Organization, WebSite (without fake SearchAction), and AutoRental with stable @id graph", () => {
    const org = organizationJsonLd(prodCtx);
    expect(org?.["@id"]).toBe("https://www.zippycarrental.in/#organization");
    expect(org?.email).toBeUndefined(); // email is pending in site.ts

    const website = webSiteJsonLd("en", prodCtx);
    expect(website?.["@id"]).toBe("https://www.zippycarrental.in/#website");
    expect(website?.potentialAction).toBeUndefined();
    expect(website?.publisher).toEqual({ "@id": "https://www.zippycarrental.in/#organization" });

    const rentals = autoRentalJsonLd("en", prodCtx);
    expect(rentals).toHaveLength(3);
    expect(rentals[0]?.["@id"]).toBe("https://www.zippycarrental.in/locations/khadi-machine-chowk#autorental");
    expect(rentals[0]?.telephone).toBe("+919921208410");
  });

  it("emits LocalBusiness/AutoRental for individual branches with postalCode and parentOrganization", () => {
    const branch = site.branches[0]!;
    const schema = localBusinessJsonLd(branch, "mr", prodCtx);
    expect(schema?.["@type"]).toBe("AutoRental");
    expect(schema?.url).toBe("https://www.zippycarrental.in/mr/locations/khadi-machine-chowk");
    expect((schema?.address as Record<string, unknown>)?.postalCode).toBe("411048");
    expect(schema?.openingHoursSpecification).toBeUndefined();
  });

  it("emits Product+Car Offer only when approved pricing exists and avoids fake prices", () => {
    const fronx = cars.find((c) => c.slug === "fronx")!;
    const fronxLd = carProductJsonLd(fronx, "en", prodCtx);
    expect(fronxLd?.["@type"]).toEqual(["Product", "Car"]);
    expect((fronxLd?.offers as Record<string, unknown>)?.price).toBe(2000);
    expect((fronxLd?.offers as Record<string, unknown>)?.priceCurrency).toBe("INR");
    expect((fronxLd?.offers as Record<string, unknown>)?.availability).toBeUndefined();

    const ertiga = cars.find((c) => c.slug === "ertiga-1")!;
    const ertigaLd = carProductJsonLd(ertiga, "en", prodCtx);
    expect(ertigaLd?.offers).toBeUndefined();
  });

  it("escapes HTML-unsafe characters in serialized JSON-LD", () => {
    const serialized = serializeJsonLd({ text: "<script>alert(1)</script>&test" });
    expect(serialized).not.toContain("<");
    expect(serialized).not.toContain(">");
    expect(serialized).not.toContain("&");
  });

  it("generates BreadcrumbList and FAQPage cleanly", () => {
    const bc = breadcrumbJsonLd(
      [{ name: "Home", url: "https://www.zippycarrental.in" }],
      prodCtx,
    );
    expect(bc?.["@type"]).toBe("BreadcrumbList");

    const faq = faqPageJsonLd([{ question: "Q?", answer: "A." }], prodCtx);
    expect(faq?.["@type"]).toBe("FAQPage");
  });
});

describe("analytics privacy guards", () => {
  it("excludes private/admin/account/auth routes across locales", () => {
    expect(isAnalyticsTrackablePath("/")).toBe(true);
    expect(isAnalyticsTrackablePath("/hi/cars/fronx")).toBe(true);
    expect(isAnalyticsTrackablePath("/mr/locations")).toBe(true);
    expect(isAnalyticsTrackablePath("/admin")).toBe(false);
    expect(isAnalyticsTrackablePath("/hi/admin/coupons")).toBe(false);
    expect(isAnalyticsTrackablePath("/account/profile")).toBe(false);
    expect(isAnalyticsTrackablePath("/mr/account/bookings")).toBe(false);
    expect(isAnalyticsTrackablePath("/login")).toBe(false);
    expect(isAnalyticsTrackablePath("/hi/signup")).toBe(false);
  });

  it("strips forbidden PII keys from analytics event parameters", () => {
    const sanitized = sanitizeAnalyticsParams({
      item_id: "fronx",
      email: "user@example.com",
      phone: "+919999999999",
      customer_name: "Test User",
      package_code: "12-hour",
    });
    expect(sanitized).toEqual({
      item_id: "fronx",
      package_code: "12-hour",
    });
  });
});
