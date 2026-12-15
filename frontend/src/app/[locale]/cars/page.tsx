import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AnalyticsViewTracker } from "@/components/analytics/AnalyticsViewTracker";
import { CtaBand } from "@/components/sections/CtaBand";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { PageIntro } from "@/components/sections/PageIntro";
import { JsonLd } from "@/components/ui/JsonLd";
import { CarGrid } from "@/features/cars/CarGrid";
import { getPublicCars } from "@/lib/catalog";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { localizedPath } from "@/lib/routes";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Meta" });
  return buildMetadata({
    locale,
    path: "/cars",
    title: t("carsTitle"),
    description: t("carsDescription"),
  });
}

export default async function CarsPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = await getTranslations();
  const cars = await getPublicCars();
  const crumbs = [
    { name: t("Common.home"), url: absoluteUrl(localizedPath(locale, "/")) },
    { name: t("Car.breadcrumbCars"), url: absoluteUrl(localizedPath(locale, "/cars")) },
  ];
  return (
    <>
      <PageIntro
        crumbs={[{ label: t("Common.home"), href: "/" }, { label: t("Car.breadcrumbCars") }]}
        title={t("Fleet.title")}
        intro={t("Fleet.intro")}
      >
        <p className="mt-6 text-sm font-semibold text-accent-ink tabular-nums">
          {t("Fleet.countLabel", { count: cars.length })}
        </p>
      </PageIntro>
      <section className="container-site py-14 lg:py-20 bg-muted/40" aria-label={t("Fleet.title")}>
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-display text-3xl font-bold text-ink">{t("Fleet.pickNextRide")}</h2>
        </div>
        <CarGrid cars={cars} headingLevel="h2" showFilters={true} />
      </section>
      <section
        aria-label={t("Home.howTitle")}
        className="border-t border-line bg-muted/60 py-16 lg:py-20"
      >
        <div className="container-site">
          <HowItWorks />
        </div>
      </section>
      <CtaBand />
      <AnalyticsViewTracker type="list" locale={locale} vehicleCount={cars.length} />
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
