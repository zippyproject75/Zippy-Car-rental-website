"use client";

import {
  CalendarClock,
  CarFront,
  LayoutDashboard,
  LogOut,
  UserCircle2,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useState, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { AuthenticatedUser } from "@/lib/auth-types";
import { cn } from "@/lib/cn";
import { localizedPath } from "@/lib/routes";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export type AccountSection = "dashboard" | "profile" | "bookings";

const NAV_ITEMS: { id: AccountSection; label: string; href: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", href: "/account", icon: LayoutDashboard },
  { id: "profile", label: "My Profile", href: "/account/profile", icon: UserCircle2 },
  { id: "bookings", label: "My Bookings", href: "/account/bookings", icon: CalendarClock },
];

function getInitials(displayName: string | null, email: string): string {
  const source = (displayName ?? "").trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase() || "ZC";
}

export function AccountShell({
  user,
  activeSection,
  title,
  subtitle,
  children,
}: {
  user: AuthenticatedUser;
  activeSection: AccountSection;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    setSigningOut(true);
    try {
      const { error } = await getSupabaseBrowserClient().auth.signOut();
      if (error) throw error;
      router.replace(localizedPath(locale, "/login"));
      router.refresh();
    } catch (err) {
      setLogoutError(err instanceof Error ? err.message : "You could not be signed out.");
      setSigningOut(false);
    }
  }

  const displayName = user.displayName?.trim() || "Zippy Customer";
  const initials = getInitials(user.displayName, user.email);

  return (
    <section className="container-site py-10 sm:py-14">
      <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">Customer Account</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-ink-2 sm:text-base">{subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/book"
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-control bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
          >
            <CarFront aria-hidden className="size-4" />
            <span>New Rental Enquiry</span>
          </Link>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:items-start">
        <aside aria-label="Customer account navigation" className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-card border border-line bg-raised p-4 shadow-raised">
            <div className="flex items-center gap-3 border-b border-line/80 pb-4">
              {user.avatarUrl ? (
                <Image
                  src={user.avatarUrl}
                  alt={displayName}
                  width={48}
                  height={48}
                  unoptimized
                  className="size-12 shrink-0 rounded-full border border-line object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/15 font-display text-sm font-bold text-accent-ink"
                >
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-ink">{displayName}</p>
                <p className="truncate text-xs text-ink-3">{user.email}</p>
              </div>
            </div>

            <nav aria-label="Account sections" className="mt-3 flex flex-wrap gap-1.5 lg:flex-col">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2.5 rounded-control border px-3 py-2 text-sm font-semibold transition-colors lg:w-full",
                      active
                        ? "border-accent bg-accent text-on-accent"
                        : "border-line bg-canvas text-ink-2 hover:bg-muted hover:text-ink lg:border-transparent lg:bg-transparent",
                    )}
                  >
                    <Icon aria-hidden className="size-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="inline-flex min-h-11 items-center gap-2.5 rounded-control border border-line bg-canvas px-3 py-2 text-left text-sm font-semibold text-danger transition-colors hover:bg-danger-surface disabled:opacity-60 lg:mt-2 lg:w-full lg:border-transparent lg:bg-transparent"
              >
                <LogOut aria-hidden className="size-4 shrink-0" />
                <span>{signingOut ? "Signing out…" : "Logout"}</span>
              </button>
            </nav>

            {logoutError ? (
              <p className="mt-3 text-xs text-danger" role="alert">
                {logoutError}
              </p>
            ) : null}
          </div>
        </aside>

        <div className="min-w-0 space-y-6">{children}</div>
      </div>
    </section>
  );
}
