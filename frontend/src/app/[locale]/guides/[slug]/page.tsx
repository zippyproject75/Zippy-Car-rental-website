import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageIntro } from "@/components/sections/PageIntro";
import { Accordion } from "@/components/ui/Accordion";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { JsonLd } from "@/components/ui/JsonLd";
import { CtaBand } from "@/components/sections/CtaBand";
import { getApprovedGuides, getGuide } from "@/data/guides";
import { ENQUIRY_PATH } from "@/data/navigation";
import { Link } from "@/i18n/navigation";
import { isLocale, locales, type Locale } from "@/i18n/routing";
import { articleJsonLd, breadcrumbJsonLd, faqPageJsonLd } from "@/lib/jsonld";
import { localizedPath } from "@/lib/routes";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

type Params = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getApprovedGuides().map((guide) => ({ locale, slug: guide.slug })),
  );
}

async function resolve(params: Params["params"]) {
  const { locale, slug } = await params;
  const guide = getGuide(slug);
  if (!isLocale(locale) || !guide) notFound();
  setRequestLocale(locale);
  return { locale: locale as Locale, guide };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, guide } = await resolve(params);
  return buildMetadata({
    locale,
    path: `/guides/${guide.slug}`,
    title: guide.content.title[locale],
    description: guide.content.description[locale],
    absoluteTitle: true,
  });
}

export default async function GuidePage({ params }: Params) {
  const { locale, guide } = await resolve(params);
  const t = await getTranslations();
  const { content } = guide;

  const related = getApprovedGuides().filter((g) => g.slug !== guide.slug);
  const faqs = content.faqs.map((f, i) => ({
    id: `${guide.slug}-faq-${i}`,
    question: f.question[locale],
    answer: f.answer[locale],
  }));

  const crumbs = [
    { name: t("Common.home"), url: absoluteUrl(localizedPath(locale, "/")) },
    { name: t("Guides.indexTitle"), url: absoluteUrl(localizedPath(locale, "/guides")) },
    {
      name: content.title[locale],
      url: absoluteUrl(localizedPath(locale, `/guides/${guide.slug}`)),
    },
  ];

  return (
    <>
      <PageIntro
        crumbs={[
          { label: t("Common.home"), href: "/" },
          { label: t("Guides.indexTitle"), href: "/guides" },
          { label: content.title[locale] },
        ]}
        title={content.title[locale]}
        intro={content.intro[locale]}
      />

      <article className="container-site max-w-3xl py-12 lg:py-16">
        <Link
          href="/guides"
          className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent-ink hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {t("Guides.backToGuides")}
        </Link>

        <div className="mt-8 space-y-10">
          {content.sections.map((section, i) => (
            <section key={i} aria-labelledby={`guide-section-${i}`}>
              <h2 id={`guide-section-${i}`} className="font-display text-2xl font-bold text-ink">
                {section.heading[locale]}
              </h2>
              <div className="mt-4 space-y-4">
                {section.blocks.map((block, j) =>
                  block.type === "paragraph" ? (
                    <p key={j} className="text-[0.9375rem] leading-relaxed text-ink-2">
                      {block.text[locale]}
                    </p>
                  ) : (
                    <ul
                      key={j}
                      className="list-disc space-y-2 pl-6 text-[0.9375rem] leading-relaxed text-ink-2 marker:text-accent-ink"
                    >
                      {block.items[locale].map((item, k) => (
                        <li key={k}>{item}</li>
                      ))}
                    </ul>
                  ),
                )}
              </div>
            </section>
          ))}
        </div>

        {faqs.length ? (
          <section className="mt-14" aria-labelledby="guide-faq-title">
            <h2 id="guide-faq-title" className="font-display text-2xl font-bold text-ink">
              {t("Guides.faqTitle")}
            </h2>
            <div className="mt-5">
              <Accordion items={faqs} />
            </div>
          </section>
        ) : null}

        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href={ENQUIRY_PATH}>
            {t("Guides.enquireCta")}
            <ArrowRight aria-hidden className="size-4" />
          </ButtonLink>
          <ButtonLink href="/cars" variant="secondary">
            {t("Guides.browseFleet")}
          </ButtonLink>
        </div>
      </article>

      {related.length ? (
        <section
          className="border-t border-line bg-muted/40 py-14"
          aria-labelledby="related-guides"
        >
          <div className="container-site">
            <h2 id="related-guides" className="font-display text-2xl font-bold text-ink">
              {t("Guides.relatedTitle")}
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {related.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/guides/${g.slug}`}
                    className="block rounded-card border border-line bg-raised p-5 transition-colors hover:border-line-strong"
                  >
                    <span className="font-display text-base font-bold text-ink">
                      {g.content.title[locale]}
                    </span>
                    <span className="mt-2 block text-sm leading-relaxed text-ink-2">
                      {g.content.description[locale]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <CtaBand />

      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={articleJsonLd(guide, locale)} />
      {faqs.length ? <JsonLd data={faqPageJsonLd(faqs)} /> : null}
    </>
  );
}
