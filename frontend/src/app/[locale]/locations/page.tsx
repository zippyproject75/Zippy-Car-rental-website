import { ArrowRight, ExternalLink, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/sections/PageIntro";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { JsonLd } from "@/components/ui/JsonLd";
import { PendingBadge } from "@/components/ui/PendingBadge";
import { directionsUrl } from "@/features/maps/maps";
import { Link } from "@/i18n/navigation";
import { getPublishedBranches } from "@/lib/catalog";
import { env } from "@/lib/env";
import { autoRentalJsonLd, breadcrumbJsonLd } from "@/lib/jsonld";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { localizedPath } from "@/lib/routes";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Meta" });
  return buildMetadata({
    locale,
    path: "/locations",
    title: t("locationsTitle"),
    description: t("locationsDescription"),
  });
}

export default async function LocationsPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = await getTranslations();
  const branches = getPublishedBranches(env.showPendingContent);

  const crumbs = [
    { name: t("Common.home"), url: absoluteUrl(localizedPath(locale, "/")) },
    { name: t("Nav.locations"), url: absoluteUrl(localizedPath(locale, "/locations")) },
  ];

  return (
    <>
      <PageIntro
        crumbs={[{ label: t("Common.home"), href: "/" }, { label: t("Nav.locations") }]}
        title={t("Locations.title")}
        intro={t("Locations.intro")}
      />

      <div className="container-site py-14 lg:py-20 space-y-12">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch) => {
            const addr = branch.publicAddress;
            const fullAddress = `${addr.lines.join(", ")}, ${addr.locality}, Maharashtra ${addr.postalCode}`;
            return (
              <article
                key={branch.id}
                className="flex flex-col justify-between rounded-card border border-line bg-raised p-6 shadow-raised hover:border-accent/40 transition-colors"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 p-3 rounded-full bg-accent/10">
                      <MapPin className="size-6 text-accent-ink" aria-hidden />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-xl font-bold text-ink">
                          <Link
                            href={`/locations/${branch.id}`}
                            className="hover:text-accent-ink transition-colors"
                          >
                            {branch.name[locale]}
                          </Link>
                        </h2>
                        {branch.pending ? <PendingBadge /> : null}
                      </div>
                      <address className="mt-2 text-sm text-ink-2 not-italic leading-relaxed">
                        {fullAddress}
                      </address>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-line">
                  <ButtonLink href={`/locations/${branch.id}`} size="sm">
                    {t("Locations.viewBranch")}
                    <ArrowRight aria-hidden className="size-4" />
                  </ButtonLink>
                  <a
                    href={directionsUrl(addr, branch.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-accent-ink hover:underline"
                  >
                    <ExternalLink className="size-4" aria-hidden />
                    {t("Maps.directions")}
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <section className="rounded-card border border-line bg-muted/40 p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">
              {t("Locations.doorstepTitle")}
            </h2>
            <p className="mt-2 text-sm text-ink-2 max-w-2xl">{t("Locations.doorstepBody")}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <ButtonLink href="/cars" variant="secondary">
              {t("Locations.exploreFleet")}
            </ButtonLink>
            <ButtonLink href="/book">{t("Locations.bookFromBranch")}</ButtonLink>
          </div>
        </section>
      </div>

      {/* Structured data */}
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd data={autoRentalJsonLd(locale)} />
    </>
  );
}
