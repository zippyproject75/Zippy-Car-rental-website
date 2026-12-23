"use client";

import { ArrowRight, Menu, Phone, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { ENQUIRY_PATH } from "@/data/navigation";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageList } from "./LanguageSwitcher";
import { NavLinks } from "./NavLinks";
import { FACEBOOK_URL, FacebookIcon, INSTAGRAM_URL, InstagramIcon } from "./SocialLinks";
import { ThemeToggle } from "./ThemeToggle";

type ContactLink = { href: string; label: string };

export function MobileMenu({ contact }: { contact: ContactLink | null }) {
  const t = useTranslations("Nav");
  const tLang = useTranslations("Language");
  const tTheme = useTranslations("Theme");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Close when navigation completes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (open) setOpen(false);
  }

  const handleClose = () => {
    document.documentElement.style.overflow = "";
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        data-testid="menu-open"
        aria-label={t("openMenu")}
        className="inline-flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-control border border-line bg-canvas text-ink transition-colors hover:border-line-strong hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-focus lg:hidden shrink-0"
      >
        <Menu aria-hidden strokeWidth={1.5} className="size-5" />
        <span className="sr-only">{t("openMenu")}</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="mobile-menu-title"
        onClose={handleClose}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-canvas p-0 text-ink shadow-2xl open:flex open:flex-col backdrop:bg-black/60 backdrop:backdrop-blur-xs outline-none"
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <h2 id="mobile-menu-title" className="eyebrow tracking-widest text-accent-ink">
            {t("menuTitle")}
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t("closeMenu")}
            className="inline-flex h-10 w-10 items-center justify-center rounded-control border border-line hover:border-line-strong hover:bg-muted focus-visible:outline-2 focus-visible:outline-focus"
            data-testid="menu-close"
          >
            <X aria-hidden strokeWidth={1.5} className="size-5" />
            <span className="sr-only">{t("closeMenu")}</span>
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto px-5 py-6">
          <nav aria-label={t("primary")}>
            <NavLinks orientation="vertical" onNavigate={() => setOpen(false)} />
          </nav>

          <div className="space-y-3 pt-2">
            <p className="eyebrow text-xs">{tLang("label")}</p>
            <LanguageList onNavigate={() => setOpen(false)} />
          </div>

          <div className="space-y-3 pt-1">
            <p className="eyebrow text-xs">{tTheme("label")}</p>
            <ThemeToggle withLabel className="w-full justify-start h-11" />
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Zippy Car Rental on Instagram (opens in a new tab)"
              title="Instagram"
              className="group inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-control border border-line bg-canvas px-3 text-sm font-medium text-ink transition-colors hover:border-accent/60 hover:bg-muted/70 hover:text-accent focus-visible:outline-2 focus-visible:outline-focus"
            >
              <InstagramIcon className="size-4 transition-transform duration-200 group-hover:scale-105" />
              <span>Instagram</span>
            </a>
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Zippy Car Rental on Facebook (opens in a new tab)"
              title="Facebook"
              className="group inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-control border border-line bg-canvas px-3 text-sm font-medium text-ink transition-colors hover:border-accent/60 hover:bg-muted/70 hover:text-accent focus-visible:outline-2 focus-visible:outline-focus"
            >
              <FacebookIcon className="size-4 transition-transform duration-200 group-hover:scale-105" />
              <span>Facebook</span>
            </a>
          </div>

          <div className="mt-auto grid gap-3 pt-4 border-t border-line/60">
            <Link
              href={ENQUIRY_PATH}
              className={buttonClass("primary", "lg", "w-full justify-center gap-2 font-bold")}
              onClick={() => setOpen(false)}
            >
              <span>{t("planMyRental")}</span>
              <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
            </Link>
            {contact ? (
              <a
                href={contact.href}
                className={buttonClass("secondary", "lg", "w-full justify-center gap-2")}
              >
                <Phone aria-hidden strokeWidth={1.5} className="size-4 text-accent-ink" />
                <span>{contact.label}</span>
              </a>
            ) : null}
          </div>
        </div>
      </dialog>
    </>
  );
}
