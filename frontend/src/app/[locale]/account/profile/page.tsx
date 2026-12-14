import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountShell } from "@/features/account/AccountShell";
import { ProfileManager } from "@/features/account/ProfileManager";
import { getCurrentUser } from "@/lib/auth";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { localizedPath } from "@/lib/routes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "My Profile",
  robots: { index: false, follow: false },
};

export default async function AccountProfilePage({
  params,
  searchParams,
}: LocaleParams & { searchParams: Promise<{ emailUpdated?: string }> }) {
  const locale = await resolveLocale(params);
  const user = await getCurrentUser();
  if (!user) {
    redirect(
      `${localizedPath(locale, "/login")}?next=${encodeURIComponent(localizedPath(locale, "/account/profile"))}`,
    );
  }
  if (user.role !== "CUSTOMER") {
    redirect(localizedPath(locale, "/admin"));
  }

  const query = await searchParams;
  const emailVerifiedNotice = query.emailUpdated === "1";

  return (
    <AccountShell
      user={user}
      activeSection="profile"
      title="My Profile"
      subtitle="View and update your name, mobile number, email address, and profile picture."
    >
      <ProfileManager initialUser={user} emailVerifiedNotice={emailVerifiedNotice} />
    </AccountShell>
  );
}
