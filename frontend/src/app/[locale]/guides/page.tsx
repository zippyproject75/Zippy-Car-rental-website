import { ArrowRight, BookOpen } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/sections/PageIntro";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { JsonLd } from "@/components/ui/JsonLd";
import { getApprovedGuides } from "@/data/guides";
import { Link } from "@/i18n/navigation";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { localizedPath } from "@/lib/routes";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Meta" });
  return buildMetadata({
    locale,
    path: "/guides",
    title: t("guidesTitle"),
    description: t("guidesDescription"),
  });
}

export default async function GuidesPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = await getTranslations();
  const guides = getApprovedGuides();
  const crumbs = [
    { name: t("Common.home"), url: absoluteUrl(localizedPath(locale, "/")) },
    { name: t("Guides.indexTitle"), url: absoluteUrl(localizedPath(locale, "/guides")) },
  ];

  return (
    <>
      <PageIntro
        crumbs={[{ label: t("Common.home"), href: "/" }, { label: t("Guides.indexTitle") }]}
        title={t("Guides.indexTitle")}
        intro={t("Guides.indexIntro")}
      />
      <section className="container-site py-14 lg:py-20" aria-label={t("Guides.indexTitle")}>
        <ul className="grid gap-6 md:grid-cols-2">
          {guides.map((guide) => (
            <li key={guide.slug}>
              <article className="flex h-full flex-col rounded-card border border-line bg-raised p-6 shadow-xs transition-colors hover:border-line-strong">
                <div className="flex items-center gap-2 text-accent-ink">
                  <BookOpen aria-hidden className="size-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {t("Guides.guideLabel")}
                  </span>
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-ink">
                  <Link
                    href={`/guides/${guide.slug}`}
                    className="hover:text-accent-ink transition-colors"
                  >
                    {guide.content.title[locale]}
                  </Link>
                </h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-2">
                  {guide.content.description[locale]}
                </p>
                <div className="mt-5">
                  <ButtonLink href={`/guides/${guide.slug}`} variant="quiet" size="sm">
                    {t("Guides.readGuide")}
                    <ArrowRight aria-hidden className="size-4" />
                  </ButtonLink>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
