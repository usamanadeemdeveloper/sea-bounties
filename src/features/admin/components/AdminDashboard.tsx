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
import { TeamManager } from "./TeamManager";
import { SettingsManager } from "./SettingsManager";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

  const navItems: { value: AdminTab; label: string }[] = [
    { value: "batches", label: `Morning Batches (${batches.length})` },
    { value: "orders", label: `Orders (${orders.length})` },
    { value: "species", label: `Fish Species (${speciesList.length})` },
    { value: "categories", label: `Categories (${categories.length})` },
    { value: "cuts", label: `Cut Styles (${cutOptions.length})` },
    { value: "zones", label: `Karachi Zones (${zones.length})` },
    { value: "payments", label: `Payments (${paymentMethods.length})` },
    { value: "team", label: `Admin Team (${teamMembers.filter((m) => m.isAdmin).length})` },
    { value: "settings", label: "Slots & Banner" },
  ];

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

      {/* Navigation: Select on mobile (< md), clean Tabs on desktop (md+) */}
      <div className="md:hidden">
        <Select
          value={activeTab}
          onValueChange={(value) => value && setActiveTab(value as AdminTab)}
          items={navItems}
        >
          <SelectTrigger className="h-11 w-full rounded-xl border-sand-200 bg-white px-3.5 text-sm font-bold text-ocean-950 shadow-sm">
            <SelectValue placeholder="Choose section" />
          </SelectTrigger>
          <SelectContent>
            {navItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as AdminTab)}
        className="hidden md:block"
      >
        <TabsList className="inline-flex h-auto w-fit flex-wrap items-center justify-start gap-1 rounded-xl border border-sand-200 bg-sand-100/80 p-1">
          {navItems.map((item) => (
            <TabsTrigger
              key={item.value}
              value={item.value}
              className="flex-none rounded-lg px-3.5 py-2 text-xs font-semibold text-ocean-900/75 hover:bg-white/60 hover:text-ocean-950 data-active:bg-ocean-900 data-active:text-white data-active:hover:bg-ocean-800 data-active:hover:text-white data-active:shadow-sm"
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Active Section */}
      <div>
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
        {activeTab === "team" && (
          <TeamManager members={teamMembers} currentUserId={currentUserId} />
        )}
        {activeTab === "settings" && (
          <SettingsManager slots={slots} settings={settings} />
        )}
      </div>
    </div>
  );
}
