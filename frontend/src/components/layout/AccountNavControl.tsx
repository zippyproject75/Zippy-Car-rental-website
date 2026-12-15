"use client";

import { CalendarClock, ChevronDown, LayoutDashboard, LogOut, UserCircle2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { authApiUrl } from "@/lib/auth-api";
import type { AuthenticatedUser } from "@/lib/auth-types";
import { cn } from "@/lib/cn";
import { localizedPath } from "@/lib/routes";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function AccountNavControl({
  variant = "desktop",
  onNavigate,
}: {
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale() as Locale;
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    async function loadSession() {
      try {
        const response = await fetch(authApiUrl("/api/auth/session"), {
          credentials: "include",
          cache: "no-store",
        });
        if (!response.ok) return;
        const payload = (await response.json()) as { user?: AuthenticatedUser | null };
        if (active) setUser(payload.user ?? null);
      } catch {
        // Keep signed-out fallback when backend is unavailable.
      }
    }
    void loadSession();
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    try {
      await getSupabaseBrowserClient().auth.signOut();
    } finally {
      setUser(null);
      onNavigate?.();
      router.replace(localizedPath(locale, "/login"));
      router.refresh();
    }
  }

  const isAccountActive = pathname === "/account" || pathname.startsWith("/account/");

  if (variant === "mobile") {
    if (user?.role === "SUPER_ADMIN") {
      return (
        <div className="space-y-2 border-t border-line/60 pt-4">
          <p className="eyebrow text-xs">{t("myAccount")}</p>
          <Link
            href="/admin"
            onClick={onNavigate}
            className="flex min-h-11 items-center gap-2.5 rounded-control border border-line bg-raised px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-muted"
          >
            <LayoutDashboard aria-hidden className="size-4 text-accent-ink" />
            <span>{t("adminDashboard")}</span>
          </Link>
        </div>
      );
    }

    if (user?.role === "CUSTOMER") {
      return (
        <div className="space-y-2 border-t border-line/60 pt-4">
          <p className="eyebrow text-xs">{t("myAccount")}</p>
          <div className="grid gap-1.5">
            <Link
              href="/account"
              onClick={onNavigate}
              className="flex min-h-11 items-center gap-2.5 rounded-control border border-line bg-raised px-3.5 py-2 text-sm font-semibold text-ink hover:bg-muted"
            >
              <LayoutDashboard aria-hidden className="size-4 text-accent-ink" />
              <span>{t("dashboard")}</span>
            </Link>
            <Link
              href="/account/profile"
              onClick={onNavigate}
              className="flex min-h-11 items-center gap-2.5 rounded-control border border-line bg-raised px-3.5 py-2 text-sm font-semibold text-ink hover:bg-muted"
            >
              <UserCircle2 aria-hidden className="size-4 text-accent-ink" />
              <span>{t("myProfile")}</span>
            </Link>
            <Link
              href="/account/bookings"
              onClick={onNavigate}
              className="flex min-h-11 items-center gap-2.5 rounded-control border border-line bg-raised px-3.5 py-2 text-sm font-semibold text-ink hover:bg-muted"
            >
              <CalendarClock aria-hidden className="size-4 text-accent-ink" />
              <span>{t("myBookings")}</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex min-h-11 items-center gap-2.5 rounded-control border border-line bg-canvas px-3.5 py-2 text-left text-sm font-semibold text-danger hover:bg-danger-surface"
            >
              <LogOut aria-hidden className="size-4" />
              <span>{t("logout")}</span>
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-2 border-t border-line/60 pt-4">
        <p className="eyebrow text-xs">{t("myAccount")}</p>
        <Link
          href="/login"
          onClick={onNavigate}
          className="flex min-h-11 items-center gap-2.5 rounded-control border border-line bg-raised px-3.5 py-2.5 text-sm font-semibold text-ink hover:bg-muted"
        >
          <UserCircle2 aria-hidden className="size-4 text-accent-ink" />
          <span>{t("signIn")}</span>
        </Link>
      </div>
    );
  }

  if (user?.role === "SUPER_ADMIN") {
    return (
      <Link
        href="/admin"
        className="inline-flex h-10 items-center gap-2 rounded-control border border-line bg-canvas px-3 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-muted/70 whitespace-nowrap shrink-0"
      >
        <LayoutDashboard aria-hidden className="size-4 text-accent-ink" />
        <span>{t("admin")}</span>
      </Link>
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        aria-label={t("signIn")}
        className="inline-flex h-10 items-center gap-1.5 rounded-control border border-line bg-canvas px-2.5 sm:px-3 text-xs font-semibold text-ink transition-colors hover:border-line-strong hover:bg-muted/70 whitespace-nowrap shrink-0"
      >
        <UserCircle2 aria-hidden className="size-4 text-accent-ink" />
        <span className="hidden xl:inline">{t("signIn")}</span>
      </Link>
    );
  }

  const label = user.displayName?.trim().split(/\s+/)[0] || t("myAccount");

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("myAccount")}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex h-10 items-center gap-1.5 rounded-control border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap",
          isAccountActive
            ? "border-accent bg-accent/15 text-ink"
            : "border-line bg-canvas text-ink hover:border-line-strong hover:bg-muted/70",
        )}
      >
        {user.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt=""
            width={22}
            height={22}
            unoptimized
            className="size-5.5 rounded-full object-cover"
          />
        ) : (
          <UserCircle2 aria-hidden className="size-4 text-accent-ink" />
        )}
        <span className="hidden max-w-24 truncate xl:inline">{label}</span>
        <ChevronDown
          aria-hidden
          className={cn("size-3.5 text-ink-3 transition-transform", open && "rotate-180")}
        />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={t("myAccount")}
          className="absolute right-0 mt-2 w-56 rounded-card border border-line bg-raised p-1.5 shadow-raised z-50"
        >
          <div className="border-b border-line/70 px-3 py-2">
            <p className="truncate text-xs font-bold text-ink">
              {user.displayName?.trim() || t("myAccount")}
            </p>
            <p className="truncate text-[11px] text-ink-3">{user.email}</p>
          </div>

          <div className="mt-1 space-y-0.5">
            <Link
              role="menuitem"
              href="/account"
              onClick={() => setOpen(false)}
              className="flex min-h-10 items-center gap-2.5 rounded-control px-3 py-2 text-xs font-semibold text-ink hover:bg-muted"
            >
              <LayoutDashboard aria-hidden className="size-4 text-accent-ink" />
              <span>{t("dashboard")}</span>
            </Link>
            <Link
              role="menuitem"
              href="/account/profile"
              onClick={() => setOpen(false)}
              className="flex min-h-10 items-center gap-2.5 rounded-control px-3 py-2 text-xs font-semibold text-ink hover:bg-muted"
            >
              <UserCircle2 aria-hidden className="size-4 text-accent-ink" />
              <span>{t("myProfile")}</span>
            </Link>
            <Link
              role="menuitem"
              href="/account/bookings"
              onClick={() => setOpen(false)}
              className="flex min-h-10 items-center gap-2.5 rounded-control px-3 py-2 text-xs font-semibold text-ink hover:bg-muted"
            >
              <CalendarClock aria-hidden className="size-4 text-accent-ink" />
              <span>{t("myBookings")}</span>
            </Link>
            <button
              role="menuitem"
              type="button"
              onClick={() => void handleLogout()}
              className="flex min-h-10 w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-xs font-semibold text-danger hover:bg-danger-surface"
            >
              <LogOut aria-hidden className="size-4" />
              <span>{t("logout")}</span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
