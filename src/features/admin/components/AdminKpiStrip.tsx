"use client";

import {
  Anchor,
  Package,
  ShoppingBag,
  Store,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface AdminKpiStripProps {
  activeBatchesCount: number;
  totalOrdersCount: number;
  pendingOrdersCount: number;
  isStoreOpen: boolean;
}

interface KpiItem {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone: string;
}

export function AdminKpiStrip({
  activeBatchesCount,
  totalOrdersCount,
  pendingOrdersCount,
  isStoreOpen,
}: AdminKpiStripProps) {
  const items: KpiItem[] = [
    {
      label: "Live Batches",
      value: activeBatchesCount,
      icon: Anchor,
      tone: "bg-ocean-100 text-ocean-800",
    },
    {
      label: "Total Orders",
      value: totalOrdersCount,
      icon: ShoppingBag,
      tone: "bg-ocean-100 text-ocean-800",
    },
    {
      label: "Needs Action",
      value: pendingOrdersCount,
      icon: Package,
      tone:
        pendingOrdersCount > 0
          ? "bg-coral-500/10 text-coral-600"
          : "bg-sand-100 text-ocean-900",
    },
    {
      label: "Storefront",
      value: isStoreOpen ? "Open" : "Paused",
      icon: Store,
      tone: isStoreOpen
        ? "bg-ocean-100 text-ocean-800"
        : "bg-coral-500/10 text-coral-600",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map(({ label, value, icon: Icon, tone }) => (
        <Card
          key={label}
          className="rounded-2xl border border-sand-200 bg-white shadow-sm"
        >
          <CardContent className="flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
            <div
              className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${tone}`}
            >
              <Icon className="size-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-extrabold leading-none tabular-nums text-ocean-950">
                {value}
              </p>
              <p className="mt-1 text-xs font-semibold leading-tight text-ocean-900/65">
                {label}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
