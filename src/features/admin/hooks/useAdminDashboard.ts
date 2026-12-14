'use client';

import { useCallback, useMemo, useState } from 'react';
import type { CatchBatchItem } from '@/features/catalog/types/catalog.types';
import type { AdminOrderSummary } from '@/features/orders/types/order.types';
import type { CopilotModalPrefill } from '@/features/ai/types/ai.types';
import { ADMIN_NAV_GROUPS } from '../constants/adminNav';
import { useAdminTabs, type AdminTab } from './useAdminTabs';

interface UseAdminDashboardParams {
  batches: CatchBatchItem[];
  orders: AdminOrderSummary[];
  speciesCount: number;
  categoriesCount: number;
  cutsCount: number;
  zonesCount: number;
  paymentsCount: number;
  activeBansCount: number;
  activeTeamCount: number;
}

export interface AdminNavItem {
  value: AdminTab;
  label: string;
  badge?: number;
}

export interface AdminNavGroup {
  group: string;
  items: AdminNavItem[];
}

export function useAdminDashboard({
  batches,
  orders,
  speciesCount,
  categoriesCount,
  cutsCount,
  zonesCount,
  paymentsCount,
  activeBansCount,
  activeTeamCount,
}: UseAdminDashboardParams) {
  const { activeTab, setActiveTab } = useAdminTabs();
  const [copilotPrefill, setCopilotPrefill] = useState<CopilotModalPrefill | null>(null);

  const handleOpenPrefilledModal = useCallback(
    (prefill: CopilotModalPrefill) => {
      if (prefill.type === 'species') setActiveTab('species');
      else if (prefill.type === 'category') setActiveTab('categories');
      else setActiveTab('batches');
      setCopilotPrefill(prefill);
    },
    [setActiveTab]
  );

  const closePrefill = useCallback(() => {
    setCopilotPrefill(null);
  }, []);

  const restockTargetBatch = useMemo(() => {
    if (copilotPrefill?.type !== 'restock') return null;
    return batches.find((b) => b.batchId === copilotPrefill.data.batchId) ?? null;
  }, [batches, copilotPrefill]);

  const activeBatchesCount = useMemo(
    () => batches.filter((b) => b.isActive !== false && b.remainingGrams > 0).length,
    [batches]
  );

  const pendingOrdersCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === 'pending' ||
          o.status === 'confirmed' ||
          o.status === 'cleaning'
      ).length,
    [orders]
  );

  const navGroups = useMemo<AdminNavGroup[]>(() => {
    const badgeCounts: Record<string, number> = {
      batches: batches.length,
      orders: orders.length,
      species: speciesCount,
      categories: categoriesCount,
      cuts: cutsCount,
      zones: zonesCount,
      payments: paymentsCount,
      security: activeBansCount,
      team: activeTeamCount,
    };

    return ADMIN_NAV_GROUPS.map((group) => ({
      group: group.group,
      items: group.items.map((item) => ({
        value: item.value,
        label: item.label,
        badge: item.badgeKey ? badgeCounts[item.badgeKey] : undefined,
      })),
    }));
  }, [
    batches.length,
    orders.length,
    speciesCount,
    categoriesCount,
    cutsCount,
    zonesCount,
    paymentsCount,
    activeBansCount,
    activeTeamCount,
  ]);

  const selectItems = useMemo(
    () =>
      navGroups.flatMap((g) =>
        g.items.map((item) => ({
          value: item.value,
          label: item.badge !== undefined ? `${item.label} (${item.badge})` : item.label,
        }))
      ),
    [navGroups]
  );

  return {
    activeTab,
    setActiveTab,
    copilotPrefill,
    closePrefill,
    handleOpenPrefilledModal,
    restockTargetBatch,
    activeBatchesCount,
    pendingOrdersCount,
    navGroups,
    selectItems,
  };
}
