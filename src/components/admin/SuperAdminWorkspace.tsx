"use client";

import { useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { StoredPlatformSettings } from "@/db/schema";
import type { CustomThemeRecordView } from "@/lib/custom-themes";
import type { InvitationSummary } from "@/lib/invitations";
import type { OrderRecordView, ReferralCodeAdminView } from "@/lib/orders";
import { InvitationsHub } from "./InvitationsHub";
import { OrdersManager } from "./OrdersManager";
import { PricingSettingsManager } from "./PricingSettingsManager";
import { ReferralsManager } from "./ReferralsManager";
import { ThemesManager } from "./ThemesManager";

type SuperAdminTab = "undangan" | "pesanan" | "tema" | "harga" | "referal";

interface SuperAdminWorkspaceProps {
  initialInvitations: InvitationSummary[];
  initialOrders: OrderRecordView[];
  initialOrdersSummary: {
    totalRevenue: number;
    paidCount: number;
    pendingCount: number;
    expiredOrFailedCount: number;
  };
  initialSettings: StoredPlatformSettings;
  initialReferrals: ReferralCodeAdminView[];
  initialCustomThemes: CustomThemeRecordView[];
  midtransConfigured: boolean;
  midtransIsProduction: boolean;
}

const WORKSPACE_TABS: ReadonlyArray<{
  id: SuperAdminTab;
  label: string;
}> = [
  { id: "undangan", label: "Undangan" },
  { id: "pesanan", label: "Pesanan Masuk" },
  { id: "tema", label: "Tema & Asset" },
  { id: "harga", label: "Pengaturan Toko" },
  { id: "referal", label: "Kode Referal" },
];

export function SuperAdminWorkspace({
  initialInvitations,
  initialOrders,
  initialOrdersSummary,
  initialSettings,
  initialReferrals,
  initialCustomThemes,
  midtransConfigured,
  midtransIsProduction,
}: SuperAdminWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<SuperAdminTab>("undangan");

  const handleTabKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % WORKSPACE_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        (currentIndex - 1 + WORKSPACE_TABS.length) % WORKSPACE_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = WORKSPACE_TABS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = WORKSPACE_TABS[nextIndex];
      if (target) {
        setActiveTab(target.id);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div
        role="tablist"
        aria-label="Menu Super Admin"
        className="flex flex-wrap gap-2 rounded-2xl border p-2"
        style={{
          backgroundColor: "var(--color-secondary)",
          borderColor: "var(--color-primary-border)",
        }}
      >
        {WORKSPACE_TABS.map((tab, index) => {
          const isActive = activeTab === tab.id;
          const badgeCount =
            tab.id === "undangan"
              ? initialInvitations.length
              : tab.id === "pesanan"
                ? initialOrdersSummary.pendingCount > 0
                  ? `${initialOrdersSummary.pendingCount} baru`
                  : String(initialOrders.length)
                : tab.id === "tema"
                  ? String(initialCustomThemes.length)
                  : tab.id === "referal"
                    ? String(initialReferrals.length)
                    : null;

          return (
            <button
              key={tab.id}
              id={`sa-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`sa-panel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              onClick={() => setActiveTab(tab.id)}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors"
              style={{
                backgroundColor: isActive
                  ? "var(--color-primary)"
                  : "var(--color-primary-surface)",
                borderColor: isActive
                  ? "var(--color-primary)"
                  : "var(--color-primary-border)",
                color: isActive
                  ? "var(--color-on-primary)"
                  : "var(--color-text)",
              }}
            >
              <span>{tab.label}</span>
              {badgeCount !== null ? (
                <span
                  className="rounded-md px-1.5 py-0.5 text-[11px] font-medium"
                  style={{
                    backgroundColor: isActive
                      ? "rgba(20, 19, 18, 0.16)"
                      : "var(--color-primary-surface)",
                    color: isActive
                      ? "var(--color-on-primary)"
                      : "var(--color-accent)",
                  }}
                >
                  {badgeCount}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`sa-panel-${activeTab}`}
        aria-labelledby={`sa-tab-${activeTab}`}
      >
        {activeTab === "undangan" ? (
          <InvitationsHub initialInvitations={initialInvitations} />
        ) : activeTab === "pesanan" ? (
          <OrdersManager
            initialOrders={initialOrders}
            initialSummary={initialOrdersSummary}
          />
        ) : activeTab === "tema" ? (
          <ThemesManager initialThemes={initialCustomThemes} />
        ) : activeTab === "harga" ? (
          <PricingSettingsManager
            initialSettings={initialSettings}
            midtransConfigured={midtransConfigured}
            midtransIsProduction={midtransIsProduction}
          />
        ) : (
          <ReferralsManager initialReferrals={initialReferrals} />
        )}
      </div>
    </div>
  );
}
