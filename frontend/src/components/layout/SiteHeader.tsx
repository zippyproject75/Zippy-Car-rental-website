import { MapPin, Phone } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getVisibleContacts } from "@/lib/contacts";
import { env } from "@/lib/env";
import { HeaderCta } from "./HeaderCta";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { NavLinks } from "./NavLinks";
import { FACEBOOK_URL, FacebookIcon, INSTAGRAM_URL, InstagramIcon } from "./SocialLinks";
import { StickyHeaderContainer } from "./StickyHeaderContainer";
import { ThemeToggle } from "./ThemeToggle";
import { Wordmark } from "./Wordmark";

export async function SiteHeader() {
  const t = await getTranslations("Nav");
  const tc = await getTranslations("Common");
  const tb = await getTranslations("Booking");
  const phone = getVisibleContacts(env.showPendingContent).phones[0];

  const topStrip = (
    <div className="container-site flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1">
          <MapPin aria-hidden strokeWidth={1.5} className="size-3 text-accent-ink" />
          <span>Pune, Maharashtra</span>
        </span>
        <span aria-hidden className="text-line-strong">
          •
        </span>
        <span>Self-Drive Car Rental</span>
      </div>
      {phone ? (
        <a
          href={`tel:${phone.e164}`}
          className="inline-flex items-center gap-1 font-semibold text-ink-2 hover:text-ink transition-colors"
        >
          <Phone aria-hidden strokeWidth={1.5} className="size-3 text-accent-ink" />
          <span>{phone.display}</span>
        </a>
      ) : null}
    </div>
  );

  return (
    <StickyHeaderContainer topStrip={topStrip}>
      {/* Left: Brand Logo */}
      <Link
        href="/"
        className="rounded-control shrink-0 py-1 focus-visible:outline-2 focus-visible:outline-focus"
        aria-label={tc("homeLink")}
      >
        <Wordmark tagline={tc("brandTagline")} />
      </Link>

      {/* Center: Primary Navigation (Desktop) */}
      <nav aria-label={t("primary")} className="hidden lg:flex items-center justify-center">
        <NavLinks orientation="horizontal" />
      </nav>

      {/* Right: Controls & Single Primary CTA */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Social Links (Desktop & Tablet) */}
        <div className="hidden sm:flex items-center gap-1.5">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow Zippy Car Rental on Instagram (opens in a new tab)"
            title="Instagram"
            className="group inline-flex h-10 w-10 min-w-10 items-center justify-center rounded-control border border-line bg-canvas text-ink-2 transition-colors hover:border-accent/60 hover:bg-muted/70 hover:text-accent focus-visible:outline-2 focus-visible:outline-focus shrink-0"
          >
            <InstagramIcon
              colored
              gradientId="zippy-ig-header"
              className="size-4 transition-transform duration-200 group-hover:scale-105"
            />
          </a>
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Follow Zippy Car Rental on Facebook (opens in a new tab)"
            title="Facebook"
            className="group inline-flex h-10 w-10 min-w-10 items-center justify-center rounded-control border border-line bg-canvas text-ink-2 transition-colors hover:border-accent/60 hover:bg-muted/70 hover:text-accent focus-visible:outline-2 focus-visible:outline-focus shrink-0"
          >
            <FacebookIcon
              colored
              className="size-4 transition-transform duration-200 group-hover:scale-105"
            />
          </a>
        </div>

        <div className="hidden sm:block">
          <LanguageSwitcher />
        </div>
        <div className="hidden sm:block">
          <ThemeToggle />
        </div>

        {/* Primary CTA button */}
        <HeaderCta />

        {/* Mobile Navigation Drawer Trigger */}
        <MobileMenu
          contact={
            phone
              ? { href: `tel:${phone.e164}`, label: tb("call", { number: phone.display }) }
              : null
          }
        />
      </div>
    </StickyHeaderContainer>
  );
}
