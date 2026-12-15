import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/sections/PageIntro";
import { JsonLd } from "@/components/ui/JsonLd";
import { FareCalculator } from "@/features/calculator/FareCalculator";
import { getPublicCars } from "@/lib/catalog";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { localizedPath } from "@/lib/routes";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { resolveLocale, type LocaleParams } from "@/lib/page";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Calculator" });
  return buildMetadata({
    locale,
    path: "/calculator",
    title: t("pageTitle"),
    description: t("pageDescription"),
    absoluteTitle: true,
  });
}

export default async function CalculatorPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const cars = await getPublicCars();
  const t = await getTranslations();
  const crumbs = [
    { name: t("Common.home"), url: absoluteUrl(localizedPath(locale, "/")) },
    { name: t("Calculator.pageIntroTitle"), url: absoluteUrl(localizedPath(locale, "/calculator")) },
  ];

  return (
    <>
      <PageIntro
        crumbs={[{ label: t("Common.home"), href: "/" }, { label: t("Calculator.pageIntroTitle") }]}
        title={t("Calculator.pageIntroTitle")}
        intro={t("Calculator.pageIntroDesc")}
      />
      <section className="container-site py-12 lg:py-16">
        <FareCalculator catalog={cars} />
      </section>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
