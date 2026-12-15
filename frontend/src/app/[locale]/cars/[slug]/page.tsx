import { FileText, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AnalyticsViewTracker } from "@/components/analytics/AnalyticsViewTracker";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { JsonLd } from "@/components/ui/JsonLd";
import { visibleLegalLinks } from "@/data/legal";
import { BookingForm } from "@/features/booking/BookingForm";
import { getBookingFormProps } from "@/features/booking/props";
import { CarCard } from "@/features/cars/CarCard";
import { CarMedia } from "@/features/cars/CarMedia";
import { PriceLine } from "@/features/cars/PriceBlock";
import { SpecList } from "@/features/cars/SpecList";
import { getPublicSpecs } from "@/features/cars/specs";
import { Link } from "@/i18n/navigation";
import { isLocale, locales, type Locale } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/auth";
import { getCars, getPublicCars, getPublishedBranches, getRelatedCars } from "@/lib/catalog";
import { visibleFact } from "@/lib/content";
import { env } from "@/lib/env";
import { breadcrumbJsonLd, carProductJsonLd } from "@/lib/jsonld";
import { localizedPath } from "@/lib/routes";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

type Params = { params: Promise<{ locale: string; slug: string }> };

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export function generateStaticParams() {
  return locales.flatMap((locale) => getCars().map((car) => ({ locale, slug: car.slug })));
}

async function resolve(params: Params["params"]) {
  const { locale, slug } = await params;
  const catalog = await getPublicCars();
  const car = catalog.find((item) => item.slug === slug);
  if (!isLocale(locale) || !car) notFound();
  setRequestLocale(locale);
  return { locale: locale as Locale, car, catalog };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, car } = await resolve(params);
  const t = await getTranslations({ locale, namespace: "Meta" });
  const unit = car.unitIdentifier ?? car.unitNumber;
  const values = { car: car.displayName, unit: unit ?? 0 };
  return buildMetadata({
    locale,
    path: `/cars/${car.slug}`,
    title: t(unit ? "carTitleUnit" : "carTitle", values),
    description: t(unit ? "carDescriptionUnit" : "carDescription", values),
    contentIndexable: car.indexable,
    image: car.images.primary
      ? {
          url: car.images.primary.src,
          width: car.images.primary.width,
          height: car.images.primary.height,
          alt: car.images.primary.alt[locale],
        }
      : undefined,
  });
}

export default async function CarPage({ params }: Params) {
  const { locale, car, catalog } = await resolve(params);
  const [t, userResult] = await Promise.all([
    getTranslations(),
    getCurrentUser()
      .then((user) => ({ user }))
      .catch((error: unknown) => ({ error })),
  ]);
  if ("error" in userResult) {
    console.error("Could not verify the customer session on the vehicle page.", userResult.error);
  }
  const user = "user" in userResult ? userResult.user : null;
  const bookingProps = await getBookingFormProps(locale, catalog);
  const bookingReturnPath = localizedPath(locale, `/book?car=${encodeURIComponent(car.slug)}`);
  const unit =
    car.unitIdentifier ??
    (car.unitNumber ? t("Common.vehicleUnit", { unit: car.unitNumber }) : null);
  const specs = getPublicSpecs(car, env.showPendingContent);
  const description = visibleFact(car.description, env.showPendingContent);
  const branches = getPublishedBranches(env.showPendingContent);
  const policies = visibleLegalLinks(locale, env.showPendingContent).filter(
    (d) => d.slug === "terms-and-conditions" || d.slug === "cancellation-and-refund-policy",
  );
  const crumbs = [
    { label: t("Common.home"), href: "/" },
    { label: t("Car.breadcrumbCars"), href: "/cars" },
    { label: unit ? `${car.model} ${unit}` : car.model },
  ];
  const intro = unit
    ? t("Car.introUnit", { car: car.displayName, unit })
    : t("Car.intro", { car: car.displayName });

  return (
    <>
      <div className="container-site pt-8 pb-28 lg:pb-20 w-full max-w-full overflow-hidden">
        <Breadcrumbs items={crumbs} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-12 w-full max-w-full overflow-hidden min-w-0">
          {/* Left Column: Car Details */}
          <div className="flex flex-col gap-8 w-full max-w-full overflow-hidden">
            <div className="overflow-hidden rounded-card border border-line bg-raised">
              <CarMedia
                car={car}
                variant="detail"
                priority
                sizes="(min-width: 1024px) 60vw, 100vw"
              />
            </div>

            <div className="flex items-center gap-3">
              {car.isAvailable !== undefined ? (
                <span
                  className={`inline-block text-white text-xs font-bold px-3 py-1 rounded ${car.isAvailable ? "bg-green-600" : "bg-amber-700"}`}
                >
                  {car.isAvailable ? t("Common.available") : t("Common.unavailable")}
                </span>
              ) : null}
              <p className="text-ink-2 text-sm">
                {car.make} {car.model}
              </p>
            </div>

            <div>
              <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">
                {car.model.toUpperCase()}
                {unit ? (
                  <span className="mt-2 block text-2xl font-bold text-accent sm:text-3xl">
                    {unit}
                  </span>
                ) : null}
              </h1>
            </div>

            {/* Specs */}
            {specs.length ? <SpecList specs={specs} /> : null}

            {/* About This Vehicle */}
            <section aria-labelledby="about-vehicle-title">
              <h2 id="about-vehicle-title" className="font-display text-xl font-bold text-ink mb-4">
                {t("Car.aboutVehicleTitle")}
              </h2>
              <p className="text-ink-2 leading-relaxed">{intro}</p>
              {description ? (
                <p className="text-ink-2 leading-relaxed mt-4">{description.value[locale]}</p>
              ) : null}
            </section>

            {/* Pune Pickup Branches */}
            {branches.length ? (
              <section aria-labelledby="car-branches-title">
                <h2 id="car-branches-title" className="font-display text-xl font-bold text-ink mb-2">
                  {t("Car.pickupBranchesTitle")}
                </h2>
                <p className="text-sm text-ink-2 mb-4">{t("Car.pickupBranchesIntro")}</p>
                <ul className="flex flex-wrap gap-2.5">
                  {branches.map((branch) => (
                    <li key={branch.id}>
                      <Link
                        href={`/locations/${branch.id}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-control border border-line bg-raised px-3.5 py-2 text-sm font-medium text-ink hover:border-line-strong hover:bg-muted transition-colors"
                      >
                        <MapPin aria-hidden className="size-4 text-accent-ink" />
                        <span>
                          {branch.name[locale]} ({branch.publicAddress.postalCode})
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          {/* Right Column: Booking Form */}
          <div className="flex flex-col gap-6 w-full max-w-full overflow-hidden">
            <div className="bg-raised border border-line rounded-card p-4 sm:p-6 shadow-raised w-full max-w-full overflow-hidden">
              <h2 className="font-display text-2xl font-bold text-ink mb-6">
                {t("Car.bookingSectionTitle")}
              </h2>

              {/* Price */}
              <div className="mb-6">
                <PriceLine carId={car.id} car={car} className="text-2xl" />
              </div>

              {/* Booking Form */}
              {"error" in userResult ? (
                <p
                  role="alert"
                  className="rounded-control border border-danger/50 bg-danger-surface p-4 text-sm leading-6 text-ink"
                >
                  We could not verify your account right now. Please try again later to continue
                  with this rental enquiry.
                </p>
              ) : user?.role === "CUSTOMER" ? (
                <BookingForm
                  {...bookingProps}
                  initialCarId={car.id}
                  headingId="car-enquiry-title"
                  showCarPreview={false}
                />
              ) : (
                <div className="rounded-control border border-line bg-muted/50 p-4 text-sm text-ink-2">
                  <p>{user ? t("Car.customerAccountRequired") : t("Car.signInPrompt")}</p>
                  {!user ? (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <Link
                        href={{ pathname: "/login", query: { next: bookingReturnPath } }}
                        className="inline-flex min-h-10 items-center rounded-control bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-hover"
                      >
                        {t("Car.signInAction")}
                      </Link>
                      <Link
                        href={{ pathname: "/signup", query: { next: bookingReturnPath } }}
                        className="inline-flex min-h-10 items-center rounded-control border border-line px-4 text-sm font-semibold text-ink hover:bg-raised"
                      >
                        {t("Car.createAccountAction")}
                      </Link>
                    </div>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </div>

        <section aria-labelledby="policies-title" className="mt-16">
          <h2 id="policies-title" className="font-display text-2xl font-bold text-ink">
            {t("Car.policiesTitle")}
          </h2>
          {policies.length ? (
            <ul className="mt-5 flex flex-wrap gap-3">
              {policies.map((doc) => (
                <li key={doc.slug}>
                  <Link
                    href={`/${doc.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-control border border-line px-4 text-sm font-medium text-ink hover:bg-muted"
                  >
                    <FileText aria-hidden className="size-4 text-accent-ink" />
                    {doc.title}
                    {doc.draft ? (
                      <span className="text-xs text-warning">({t("Common.draftBadge")})</span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-2">
            {t("Car.policiesPending")}
          </p>
        </section>

        <section aria-labelledby="related-title" className="mt-20">
          <h2 id="related-title" className="font-display text-2xl font-bold text-ink">
            {t("Car.relatedTitle")}
          </h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {getRelatedCars(car, catalog).map((other) => (
              <li key={other.id} className="flex">
                <CarCard car={other} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Mobile sticky enquiry action */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-raised px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <PriceLine carId={car.id} car={car} className="min-w-0 truncate text-sm text-ink" />
          <ButtonLink href={{ pathname: "/book", query: { car: car.slug } }} size="md">
            {t("Fleet.enquire")}
          </ButtonLink>
        </div>
      </div>

      <AnalyticsViewTracker type="detail" locale={locale} carSlug={car.slug} carModel={car.displayName} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t("Common.home"), url: absoluteUrl(localizedPath(locale, "/")) },
          { name: t("Car.breadcrumbCars"), url: absoluteUrl(localizedPath(locale, "/cars")) },
          {
            name: unit ? `${car.displayName} ${unit}` : car.displayName,
            url: absoluteUrl(localizedPath(locale, `/cars/${car.slug}`)),
          },
        ])}
      />
      <JsonLd data={carProductJsonLd(car, locale)} />
    </>
  );
}
