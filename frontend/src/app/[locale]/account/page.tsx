import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountShell } from "@/features/account/AccountShell";
import { CustomerDashboard } from "@/features/account/CustomerDashboard";
import { site } from "@/data/site";
import { getCurrentUser, getCustomerBookings } from "@/lib/auth";
import { getVisibleContacts } from "@/lib/contacts";
import { env } from "@/lib/env";
import { resolveLocale, type LocaleParams } from "@/lib/page";
import { localizedPath } from "@/lib/routes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Customer Dashboard",
  robots: { index: false, follow: false },
};

export default async function AccountPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const user = await getCurrentUser();
  if (!user) {
    redirect(`${localizedPath(locale, "/login")}?next=${encodeURIComponent(localizedPath(locale, "/account"))}`);
  }
  if (user.role !== "CUSTOMER") {
    redirect(localizedPath(locale, "/admin"));
  }

  const [{ data, error }, contacts] = await Promise.all([
    getCustomerBookings(),
    Promise.resolve(getVisibleContacts(env.showPendingContent)),
  ]);

  const welcomeName = user.displayName?.trim() || "Customer";

  return (
    <AccountShell
      user={user}
      activeSection="dashboard"
      title={`Welcome back, ${welcomeName}`}
      subtitle="Overview of your Zippy Car Rental profile and recent booking activity."
    >
      <CustomerDashboard
        user={user}
        initialBookings={data?.bookings ?? []}
        initialError={error}
        whatsappE164={
          site.contacts.whatsapp.status === "confirmed" ? site.contacts.whatsapp.value.e164 : null
        }
        phoneDisplay={contacts.phones[0]?.display ?? null}
        phoneE164={contacts.phones[0]?.e164 ?? null}
      />
    </AccountShell>
  );
}
