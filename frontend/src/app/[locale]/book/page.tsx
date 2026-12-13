import { MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageIntro } from "@/components/sections/PageIntro";
import { JsonLd } from "@/components/ui/JsonLd";
import { Link } from "@/i18n/navigation";
import { BookFromSearchParams } from "@/features/booking/BookFromSearchParams";
import { BookingForm } from "@/features/booking/BookingForm";
import { getBookingFormProps } from "@/features/booking/props";
import { getCurrentUser } from "@/lib/auth";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { localizedPath } from "@/lib/routes";
import { absoluteUrl, buildMetadata } from "@/lib/seo";
import { resolveLocale, type LocaleParams } from "@/lib/page";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "Meta" });
  return buildMetadata({
    locale,
    path: "/book",
    title: t("bookTitle"),
    description: t("bookDescription"),
  });
}

export default async function BookPage({
  params,
}: LocaleParams) {
  const locale = await resolveLocale(params);
  const userResult = await getCurrentUser()
    .then((user) => ({ user }))
    .catch(() => ({ user: null }));
  const user = userResult.user;
  if (user && user.role !== "CUSTOMER") redirect(localizedPath(locale, "/admin"));

  const t = await getTranslations();
  const props = await getBookingFormProps(locale);
  const steps = (["1", "2", "3"] as const).map((n) => t(`Home.steps.${n}.title`));
  const crumbs = [
    { name: t("Common.home"), url: absoluteUrl(localizedPath(locale, "/")) },
    { name: t("Booking.pageTitle"), url: absoluteUrl(localizedPath(locale, "/book")) },
  ];

  return (
    <>
      <PageIntro
        crumbs={[{ label: t("Common.home"), href: "/" }, { label: t("Booking.pageTitle") }]}
        title={t("Booking.pageTitle")}
        intro={t("Booking.pageIntro")}
      />
      <div className="w-full max-w-full overflow-x-hidden">
        <div className="container-site py-10 lg:py-14 px-4 sm:px-6 space-y-12">
          <section aria-labelledby="book-form-title" className="w-full max-w-full">
            <h2 id="book-form-title" className="sr-only">
              {t("Booking.formLabel")}
            </h2>
            {/* Keep a simple fallback while the selected vehicle is read from the URL. */}
            <Suspense
              fallback={
                <BookingForm
                  {...props}
                  headingId="book-form-title"
                  isSignedIn={Boolean(user)}
                  userEmail={user?.email ?? null}
                />
              }
            >
              <BookFromSearchParams
                {...props}
                headingId="book-form-title"
                isSignedIn={Boolean(user)}
                userEmail={user?.email ?? null}
              />
            </Suspense>
          </section>

          <aside
            aria-labelledby="book-how-title"
            className="rounded-card border border-line bg-raised p-6 sm:p-8 shadow-xs"
          >
            <h2 id="book-how-title" className="eyebrow">
              {t("Home.howTitle")}
            </h2>
            <ol className="mt-4 grid gap-4 sm:grid-cols-3">
              {steps.map((step, i) => (
                <li key={step} className="flex gap-3 text-[0.9375rem] text-ink">
                  <span className="font-display text-sm font-bold text-accent-ink tabular-nums">
                    0{i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex gap-2.5 text-sm leading-relaxed text-ink-2">
                <MessageCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
                {t("Booking.readyBody")}
              </p>
              {props.contacts.phones[0] ? (
                <a
                  href={`tel:${props.contacts.phones[0].e164}`}
                  className="inline-flex shrink-0 items-center gap-2 text-sm font-medium text-ink hover:underline"
                >
                  <Phone aria-hidden className="size-4 text-accent-ink" />
                  {t("Booking.call", { number: props.contacts.phones[0].display })}
                  {props.contacts.phones[0].pending ? (
                    <span className="text-xs text-warning">({t("Common.pendingBadge")})</span>
                  ) : null}
                </a>
              ) : null}
            </div>
          </aside>
        </div>
      </div>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
    </>
  );
}
