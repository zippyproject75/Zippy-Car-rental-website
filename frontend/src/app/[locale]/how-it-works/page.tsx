import {
  ArrowRight,
  CalendarClock,
  CarFront,
  Check,
  CheckCircle2,
  Clock,
  FileCheck,
  KeyRound,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/sections/PageIntro";
import { RentalJourneyFlowchart } from "@/components/sections/RentalJourneyFlowchart";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ENQUIRY_PATH } from "@/data/navigation";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Meta" });
  return buildMetadata({
    locale,
    path: "/how-it-works",
    title: t("howItWorksTitle"),
    description: t("howItWorksDescription"),
  });
}

export default async function HowItWorksPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const tNav = await getTranslations({ locale, namespace: "Nav" });
  const tCommon = await getTranslations({ locale, namespace: "Common" });
  const t = await getTranslations({ locale, namespace: "HowItWorksPage" });

  const STEPS = [
    {
      num: "01",
      title: t("steps.1.title"),
      badge: t("steps.1.badge"),
      icon: CarFront,
      desc: t("steps.1.desc"),
      points: [t("steps.1.p1"), t("steps.1.p2"), t("steps.1.p3")],
      ctaText: t("steps.1.cta"),
      ctaHref: "/cars",
    },
    {
      num: "02",
      title: t("steps.2.title"),
      badge: t("steps.2.badge"),
      icon: MapPin,
      desc: t("steps.2.desc"),
      points: [t("steps.2.p1"), t("steps.2.p2"), t("steps.2.p3")],
      ctaText: null,
      ctaHref: null,
    },
    {
      num: "03",
      title: t("steps.3.title"),
      badge: t("steps.3.badge"),
      icon: CalendarClock,
      desc: t("steps.3.desc"),
      points: [t("steps.3.p1"), t("steps.3.p2"), t("steps.3.p3")],
      ctaText: null,
      ctaHref: null,
    },
    {
      num: "04",
      title: t("steps.4.title"),
      badge: t("steps.4.badge"),
      icon: MessageCircle,
      desc: t("steps.4.desc"),
      points: [t("steps.4.p1"), t("steps.4.p2"), t("steps.4.p3")],
      ctaText: t("steps.4.cta"),
      ctaHref: ENQUIRY_PATH,
    },
    {
      num: "05",
      title: t("steps.5.title"),
      badge: t("steps.5.badge"),
      icon: ShieldCheck,
      desc: t("steps.5.desc"),
      points: [t("steps.5.p1"), t("steps.5.p2"), t("steps.5.p3")],
      ctaText: null,
      ctaHref: null,
    },
    {
      num: "06",
      title: t("steps.6.title"),
      badge: t("steps.6.badge"),
      icon: Sparkles,
      desc: t("steps.6.desc"),
      points: [t("steps.6.p1"), t("steps.6.p2"), t("steps.6.p3")],
      ctaText: null,
      ctaHref: null,
    },
  ];

  const HIGHLIGHTS = [
    { icon: CheckCircle2, title: t("highlights.1.title"), desc: t("highlights.1.desc") },
    { icon: FileCheck, title: t("highlights.2.title"), desc: t("highlights.2.desc") },
    { icon: Clock, title: t("highlights.3.title"), desc: t("highlights.3.desc") },
    { icon: KeyRound, title: t("highlights.4.title"), desc: t("highlights.4.desc") },
  ];

  return (
    <>
      <PageIntro
        crumbs={[{ label: tCommon("home"), href: "/" }, { label: tNav("howItWorks") }]}
        title={t("heroTitle")}
        intro={t("heroIntro")}
      />

      <RentalJourneyFlowchart id="how-it-works-flowchart" />

      <section
        aria-label={tNav("howItWorks")}
        className="container-site py-16 sm:py-20 lg:py-24"
      >
        <div className="max-w-2xl">
          <p className="eyebrow mb-3">{t("timelineEyebrow")}</p>
          <h2 className="font-display text-3xl font-extrabold tracking-[-0.02em] text-ink sm:text-4xl">
            {t("timelineTitle")}
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-ink-2">
            {t("timelineSubtitle")}
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="group relative flex flex-col justify-between rounded-2xl border border-line bg-raised p-6 sm:p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-line-strong hover:shadow-raised"
              >
                <div>
                  <div className="flex items-center justify-between border-b border-line/60 pb-5">
                    <span className="flex size-12 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-ink transition-colors group-hover:bg-accent group-hover:text-on-accent">
                      <Icon aria-hidden className="size-6" />
                    </span>
                    <span className="font-display text-2xl font-black tracking-tight text-accent-ink tabular-nums">
                      {step.num}
                    </span>
                  </div>

                  <div className="mt-5">
                    <span className="inline-block text-[0.6875rem] font-bold uppercase tracking-wider text-accent-ink">
                      {step.badge}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink-2">{step.desc}</p>
                  </div>

                  <ul className="mt-5 space-y-2.5 border-t border-line/60 pt-5">
                    {step.points.map((pt, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-xs sm:text-sm text-ink-2"
                      >
                        <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
                        <span className="leading-relaxed">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {step.ctaText && step.ctaHref ? (
                  <div className="mt-6 pt-4 border-t border-line/60">
                    <ButtonLink
                      href={step.ctaHref}
                      variant="quiet"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-accent-ink hover:text-ink transition-colors"
                    >
                      {step.ctaText}
                      <ArrowRight aria-hidden className="size-3.5" />
                    </ButtonLink>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </section>

      <section
        aria-label={t("commitmentsTitle")}
        className="border-t border-line bg-muted/30 py-16 sm:py-20"
      >
        <div className="container-site">
          <div className="max-w-2xl">
            <p className="eyebrow mb-3">{t("commitmentsEyebrow")}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              {t("commitmentsTitle")}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="rounded-xl border border-line bg-canvas p-6 shadow-xs">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-accent/10 text-accent-ink">
                    <Icon aria-hidden className="size-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-ink">{item.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm leading-relaxed text-ink-2">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section aria-labelledby="how-cta-title" className="border-t border-line bg-canvas text-ink">
        <div className="container-site relative overflow-hidden py-20 lg:py-28">
          <div
            aria-hidden
            className="absolute left-4 top-0 h-px w-20 bg-accent sm:left-6 lg:left-8"
          />

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow mb-3">{t("ctaEyebrow")}</p>
              <h2
                id="how-cta-title"
                className="font-display text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl lg:text-5xl"
              >
                {t("ctaTitle")}
              </h2>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-ink-2">{t("ctaBody")}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 lg:shrink-0">
              <ButtonLink href={ENQUIRY_PATH} size="lg">
                {t("ctaBook")}
                <ArrowRight aria-hidden className="size-5" />
              </ButtonLink>
              <ButtonLink href="/cars" variant="secondary" size="lg">
                {t("ctaCars")}
              </ButtonLink>
              <ButtonLink href="/contact" variant="quiet" size="lg">
                {t("ctaContact")}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
