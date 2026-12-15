import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageIntro } from "@/components/sections/PageIntro";
import { SupportCenter, type PublicFeedbackItem } from "@/features/support/SupportCenter";
import { backendApiUrl } from "@/lib/auth-api";
import { getPublicCars } from "@/lib/catalog";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Meta" });
  return buildMetadata({
    locale,
    path: "/support",
    title: t("supportTitle"),
    description: t("supportDescription"),
    absoluteTitle: true,
  });
}

async function getPublishedFeedback(): Promise<PublicFeedbackItem[]> {
  try {
    const response = await fetch(backendApiUrl("/api/public/feedback"), { cache: "no-store" });
    if (!response.ok) return [];
    const payload = (await response.json()) as { feedback?: PublicFeedbackItem[] };
    return Array.isArray(payload.feedback) ? payload.feedback : [];
  } catch {
    return [];
  }
}

export default async function SupportPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale });
  const [cars, initialFeedback] = await Promise.all([getPublicCars(), getPublishedFeedback()]);

  return (
    <>
      <PageIntro
        crumbs={[{ label: t("Common.home"), href: "/" }, { label: t("Nav.support") }]}
        title={t("Support.title")}
        intro={t("Support.intro")}
      />
      <section className="container-site py-12 lg:py-16">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-card bg-raised" />}>
          <SupportCenter
            initialFeedback={initialFeedback}
            cars={cars.map((car) => ({ slug: car.slug, displayName: car.displayName }))}
          />
        </Suspense>
      </section>
    </>
  );
}
