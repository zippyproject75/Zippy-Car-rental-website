import { ArrowRight, Clock, ExternalLink, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { JsonLd } from "@/components/ui/JsonLd";
import { site } from "@/data/site";
import { MapEmbed } from "@/features/maps/MapEmbed";
import { directionsUrl } from "@/features/maps/maps";
import { Link } from "@/i18n/navigation";
import { isLocale, locales } from "@/i18n/routing";
import { getVisibleContacts } from "@/lib/contacts";
import { env } from "@/lib/env";
import { breadcrumbJsonLd, localBusinessJsonLd } from "@/lib/jsonld";
import { localizedPath } from "@/lib/routes";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import type { BranchId } from "@/types/site";

type BranchPageParams = Promise<{ locale: string; branchId: string }>;

export async function generateStaticParams() {
  return locales.flatMap((locale) =>
    site.branches.map((branch) => ({
      locale,
      branchId: branch.id,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: BranchPageParams;
}): Promise<Metadata> {
  const { locale, branchId } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const branch = site.branches.find((b) => b.id === (branchId as BranchId));
  if (!branch) notFound();

  const t = await getTranslations({ locale, namespace: "Meta" });
  const postalCode = branch.address.value?.postalCode ?? "";
  return buildMetadata({
    locale,
    path: `/locations/${branchId}`,
    title: t("branchTitle", { branch: branch.name[locale] }),
    description: t("branchDescription", { branch: branch.name[locale], postalCode }),
  });
}

export default async function BranchPage({ params }: { params: BranchPageParams }) {
  const { locale, branchId } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const branch = site.branches.find((b) => b.id === (branchId as BranchId));
  if (!branch) {
    notFound();
  }

  const t = await getTranslations();
  const contacts = getVisibleContacts(env.showPendingContent);
  const primaryPhone =
    branch.phone.status === "confirmed" ? branch.phone.value : contacts.phones[0] ?? null;
  const whatsapp = site.contacts.whatsapp.status === "confirmed" ? site.contacts.whatsapp.value : null;
  const otherBranches = site.branches.filter((b) => b.id !== branch.id);
  const address = branch.address.value;

  const crumbs = [
    { name: t("Common.home"), url: absoluteUrl(localizedPath(locale, "/")) },
    { name: t("Nav.locations"), url: absoluteUrl(localizedPath(locale, "/locations")) },
    {
      name: branch.name[locale],
      url: absoluteUrl(localizedPath(locale, `/locations/${branchId}`)),
    },
  ];

  return (
    <>
      <div className="container-site py-12 sm:py-16 lg:py-20">
        <Breadcrumbs
          items={[
            { label: t("Common.home"), href: "/" },
            { label: t("Nav.locations"), href: "/locations" },
            { label: branch.name[locale] },
          ]}
        />

        <div className="mt-6 max-w-4xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-ink mb-4">
            {t("Meta.branchTitle", { branch: branch.name[locale] })}
          </h1>
          <p className="text-lg text-ink-2 mb-10">
            {t("Meta.branchDescription", {
              branch: branch.name[locale],
              postalCode: address?.postalCode ?? "",
            })}
          </p>

          <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
            <div className="rounded-card border border-line bg-raised p-6 shadow-raised space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 p-3 rounded-full bg-accent/10">
                  <MapPin className="size-6 text-accent-ink" aria-hidden />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-display text-lg font-bold text-ink mb-2">
                    {t("Locations.addressLabel")}
                  </h2>
                  {address ? (
                    <address className="not-italic text-sm text-ink-2 leading-relaxed">
                      {address.lines.map((line, i) => (
                        <span key={i} className="block">
                          {line}
                        </span>
                      ))}
                      <span className="mt-1 block">
                        {address.locality}, {site.region} {address.postalCode}
                      </span>
                    </address>
                  ) : null}
                </div>
              </div>

              {branch.hours.value ? (
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 p-3 rounded-full bg-accent/10">
                    <Clock className="size-6 text-accent-ink" aria-hidden />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-display text-lg font-bold text-ink mb-2">
                      {t("Locations.hoursLabel")}
                    </h2>
                    <p className="text-sm text-ink-2 leading-relaxed">{branch.hours.value[locale]}</p>
                  </div>
                </div>
              ) : null}

              {primaryPhone ? (
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 p-3 rounded-full bg-accent/10">
                    <Phone className="size-6 text-accent-ink" aria-hidden />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-display text-lg font-bold text-ink mb-2">
                      {t("Locations.phoneLabel")}
                    </h2>
                    <a
                      href={`tel:${primaryPhone.e164}`}
                      className="text-sm font-semibold text-ink hover:text-accent-ink tabular-nums"
                    >
                      {primaryPhone.display}
                    </a>
                  </div>
                </div>
              ) : null}

              {whatsapp ? (
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 p-3 rounded-full bg-accent/10">
                    <MessageCircle className="size-6 text-accent-ink" aria-hidden />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-display text-lg font-bold text-ink mb-2">
                      {t("Locations.whatsappLabel")}
                    </h2>
                    <a
                      href={`https://wa.me/${whatsapp.e164.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-accent-ink hover:underline tabular-nums"
                    >
                      {whatsapp.display}
                    </a>
                  </div>
                </div>
              ) : null}

              <div className="pt-4 border-t border-line flex flex-wrap gap-3">
                <ButtonLink href="/book">
                  {t("Locations.bookFromBranch")}
                  <ArrowRight aria-hidden className="size-4" />
                </ButtonLink>
                <ButtonLink href="/cars" variant="secondary">
                  {t("Locations.exploreFleet")}
                </ButtonLink>
              </div>
            </div>

            {address ? (
              <div className="rounded-card border border-line bg-raised p-5 shadow-raised flex flex-col justify-between gap-4">
                <MapEmbed
                  apiKey={env.mapsEmbedKey}
                  address={address}
                  branchName={branch.name[locale]}
                />
                <a
                  href={directionsUrl(address, branch.id)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-accent px-4 py-2.5 text-sm font-bold text-on-accent hover:bg-accent-hover transition-colors"
                >
                  <ExternalLink className="size-4" aria-hidden />
                  {t("Maps.directionsFor", { branch: branch.name[locale] })}
                </a>
              </div>
            ) : null}
          </div>

          <section className="mt-10 rounded-card border border-line bg-muted/40 p-6">
            <h2 className="font-display text-lg font-bold text-ink">
              {t("Locations.doorstepTitle")}
            </h2>
            <p className="mt-2 text-sm text-ink-2">{t("Locations.doorstepBody")}</p>
          </section>

          <section aria-labelledby="other-branches-title" className="mt-12">
            <h2 id="other-branches-title" className="font-display text-xl font-bold text-ink mb-4">
              {t("Locations.otherBranchesTitle")}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {otherBranches.map((other) => (
                <li key={other.id}>
                  <Link
                    href={`/locations/${other.id}`}
                    className="flex items-center justify-between rounded-card border border-line bg-raised p-4 hover:border-accent/40 transition-colors"
                  >
                    <div>
                      <p className="font-display font-bold text-ink">{other.name[locale]}</p>
                      {other.address.value ? (
                        <p className="mt-1 text-xs text-ink-2">
                          {other.address.value.locality} {other.address.value.postalCode}
                        </p>
                      ) : null}
                    </div>
                    <ArrowRight aria-hidden className="size-4 text-accent-ink" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Structured data */}
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      {address ? <JsonLd data={localBusinessJsonLd(branch, locale)} /> : null}
    </>
  );
}
