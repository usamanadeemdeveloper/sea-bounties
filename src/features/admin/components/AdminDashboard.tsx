"use client";

import { Anchor, LogOut, Package, ShoppingBag, Store } from "lucide-react";
import type {
  CatchBatchItem,
  CategoryInfo,
  CutOption,
  DeliverySlotOption,
  DeliveryZone,
  PaymentMethodOption,
  SpeciesInfo,
  StoreSettings,
} from "@/features/catalog/types/catalog.types";
import type { AdminOrderSummary } from "@/features/orders/types/order.types";
import type { AdminTeamMember } from "../types/team.types";
import { useAdminTabs, type AdminTab } from "../hooks/useAdminTabs";
import { BatchManager } from "./BatchManager";
import { OrderManager } from "./OrderManager";
import { SpeciesManager } from "./SpeciesManager";
import { CategoryManager } from "./CategoryManager";
import { CutManager } from "./CutManager";
import { ZoneManager } from "./ZoneManager";
import { PaymentMethodManager } from "./PaymentMethodManager";
import { SecurityManager } from "./SecurityManager";
import { TeamManager } from "./TeamManager";
import { SettingsManager } from "./SettingsManager";
import type { AdminSecurityOverview } from "../repositories/security.repository";
import { logoutAdminAction } from "../actions/auth.action";
import { AdminCopilotSheet } from "@/features/ai/components/AdminCopilotSheet";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AdminDashboardProps {
  batches: CatchBatchItem[];
  orders: AdminOrderSummary[];
  categories: CategoryInfo[];
  speciesList: SpeciesInfo[];
  cutOptions: CutOption[];
  zones: DeliveryZone[];
  slots: DeliverySlotOption[];
  paymentMethods: PaymentMethodOption[];
  teamMembers: AdminTeamMember[];
  security: AdminSecurityOverview;
  settings: StoreSettings;
  isDemoMode: boolean;
  adminEmail?: string;
  currentUserId?: string;
}

export function AdminDashboard({
  batches,
  orders,
  categories,
  speciesList,
  cutOptions,
  zones,
  slots,
  paymentMethods,
  teamMembers,
  security,
  settings,
  isDemoMode,
  adminEmail,
  currentUserId,
}: AdminDashboardProps) {
  const { activeTab, setActiveTab } = useAdminTabs();

  const activeBatchesCount = batches.filter(
    (b) => b.isActive !== false && b.remainingGrams > 0,
  ).length;
  const pendingOrdersCount = orders.filter(
    (o) =>
      o.status === "pending" ||
      o.status === "confirmed" ||
      o.status === "cleaning",
  ).length;
  const activeBansCount = security.activeBansCount;

  const navGroups: {
    group: string;
    items: { value: AdminTab; label: string; badge?: number }[];
  }[] = [
    {
      group: "Operations",
      items: [
        { value: "batches", label: "Morning Batches", badge: batches.length },
        { value: "orders", label: "Orders", badge: orders.length },
      ],
    },
    {
      group: "Catalog",
      items: [
        { value: "species", label: "Fish Species", badge: speciesList.length },
        { value: "categories", label: "Categories", badge: categories.length },
        { value: "cuts", label: "Cut Styles", badge: cutOptions.length },
      ],
    },
    {
      group: "Logistics & Pay",
      items: [
        { value: "zones", label: "Karachi Zones", badge: zones.length },
        { value: "payments", label: "Payments", badge: paymentMethods.length },
        { value: "settings", label: "Slots & Banner" },
      ],
    },
    {
      group: "Security & Team",
      items: [
        { value: "security", label: "Security", badge: activeBansCount },
        {
          value: "team",
          label: "Admin Team",
          badge: teamMembers.filter((m) => m.isAdmin).length,
        },
      ],
    },
  ];

  const selectItems = navGroups.flatMap((g) =>
    g.items.map((item) => ({
      value: item.value,
      label: item.badge !== undefined ? `${item.label} (${item.badge})` : item.label,
    })),
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-sand-200 pb-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-2xl font-extrabold text-ocean-950 sm:text-3xl">
              Harbor Console
            </h1>
            <Badge variant={isDemoMode ? "sand" : "ocean"}>
              {isDemoMode ? "Demo" : "Live"}
            </Badge>
          </div>
          <p className="mt-1 truncate text-xs text-ocean-900/70 sm:text-sm">
            {isDemoMode
              ? "Connect Supabase in .env.local for live persistence & auth."
              : `Signed in as ${adminEmail ?? "Harbor Admin"}`}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <AdminCopilotSheet storeSettings={settings} />
          {!isDemoMode && (
            <form action={logoutAdminAction}>
              <Button type="submit" variant="outline" size="sm">
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* KPI Strip: 2x2 on mobile, 4-col on desktop */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
          <CardContent className="flex items-center gap-3 p-3.5 sm:p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ocean-100 text-ocean-800">
              <Anchor className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-ocean-900/65">
                Live Batches
              </p>
              <p className="text-lg font-extrabold text-ocean-950">
                {activeBatchesCount}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
          <CardContent className="flex items-center gap-3 p-3.5 sm:p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ocean-100 text-ocean-800">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-ocean-900/65">
                Total Orders
              </p>
              <p className="text-lg font-extrabold text-ocean-950">
                {orders.length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
          <CardContent className="flex items-center gap-3 p-3.5 sm:p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-coral-500/10 text-coral-600">
              <Package className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-ocean-900/65">
                Needs Action
              </p>
              <p className="text-lg font-extrabold text-ocean-950">
                {pendingOrdersCount}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
          <CardContent className="flex items-center gap-3 p-3.5 sm:p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sand-100 text-ocean-900">
              <Store className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-semibold text-ocean-900/65">
                Storefront
              </p>
              <p className="text-sm font-extrabold text-ocean-950">
                {settings.isStoreOpen ? "Open" : "Paused"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Navigation: Select on mobile (< md), Grouped Sidebar on desktop (md+) */}
      <div className="md:hidden">
        <Select
          value={activeTab}
          onValueChange={(value) => value && setActiveTab(value as AdminTab)}
          items={selectItems}
        >
          <SelectTrigger className="h-11 w-full rounded-xl border-sand-200 bg-white px-3.5 text-sm font-bold text-ocean-950 shadow-sm">
            <SelectValue placeholder="Choose section" />
          </SelectTrigger>
          <SelectContent>
            {selectItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-6 md:flex-row md:items-stretch">
        <aside className="hidden w-56 shrink-0 rounded-2xl border border-sand-200 bg-white p-3 shadow-sm md:flex md:h-136 md:flex-col md:overflow-y-auto">
          <nav aria-label="Harbor Console Sections" className="space-y-4">
            {navGroups.map((group) => (
              <div key={group.group} className="space-y-1">
                <p className="px-2.5 text-[10px] font-bold uppercase tracking-wider text-ocean-900/45">
                  {group.group}
                </p>
                {group.items.map((item) => {
                  const isActive = activeTab === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setActiveTab(item.value)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                        isActive
                          ? "bg-ocean-900 text-white shadow-sm"
                          : "text-ocean-900/80 hover:bg-sand-100 hover:text-ocean-950"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      {item.badge !== undefined && (
                        <span
                          className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-sand-100 text-ocean-900/70"
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* Active Section */}
        <main className="min-w-0 flex-1 md:h-136 md:overflow-y-auto md:pr-1">
        {activeTab === "batches" && (
          <BatchManager batches={batches} speciesList={speciesList} />
        )}
        {activeTab === "orders" && <OrderManager orders={orders} />}
        {activeTab === "species" && (
          <SpeciesManager
            speciesList={speciesList}
            categories={categories}
            cutOptions={cutOptions}
          />
        )}
        {activeTab === "categories" && (
          <CategoryManager categories={categories} />
        )}
        {activeTab === "cuts" && <CutManager cutOptions={cutOptions} />}
        {activeTab === "zones" && <ZoneManager zones={zones} />}
        {activeTab === "payments" && (
          <PaymentMethodManager paymentMethods={paymentMethods} />
        )}
        {activeTab === "security" && <SecurityManager security={security} />}
        {activeTab === "team" && (
          <TeamManager members={teamMembers} currentUserId={currentUserId} />
        )}
        {activeTab === "settings" && (
          <SettingsManager slots={slots} settings={settings} />
        )}
        </main>
      </div>
    </div>
  );
}
