import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SuperAdminWorkspace } from "@/components/admin/SuperAdminWorkspace";
import { getAdminSession } from "@/lib/auth";
import { listAllCustomThemes } from "@/lib/custom-themes";
import { listInvitations } from "@/lib/invitations";
import {
  isMidtransConfigured,
  isMidtransProduction,
} from "@/lib/midtrans";
import {
  listOrdersWithSummary,
  listReferralCodesWithStats,
} from "@/lib/orders";
import { getPlatformSettings } from "@/lib/platform-settings";

export const metadata: Metadata = {
  title: "Panel Super Admin | Framea Studio",
};

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  if (session.role === "couple") {
    redirect(`/admin/${session.slug}`);
  }

  const [invitations, ordersData, settings, referrals, customThemes] =
    await Promise.all([
      listInvitations(),
      listOrdersWithSummary(),
      getPlatformSettings(),
      listReferralCodesWithStats(),
      listAllCustomThemes(),
    ]);

  return (
    <SuperAdminWorkspace
      initialInvitations={invitations}
      initialOrders={ordersData.orders}
      initialOrdersSummary={ordersData.summary}
      initialSettings={settings}
      initialReferrals={referrals}
      initialCustomThemes={customThemes}
      midtransConfigured={isMidtransConfigured()}
      midtransIsProduction={isMidtransProduction()}
    />
  );
}
