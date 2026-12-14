'use client';

import { useCallback } from 'react';
import { useSearchParams } from 'next/navigation';

export const ADMIN_TABS = [
  'batches', 'orders', 'species', 'categories', 'cuts',
  'zones', 'payments', 'security', 'team', 'settings',
] as const;

export type AdminTab = (typeof ADMIN_TABS)[number];

const DEFAULT_TAB: AdminTab = 'batches';

function isAdminTab(value: string | null): value is AdminTab {
  return value !== null && (ADMIN_TABS as readonly string[]).includes(value);
}

export function useAdminTabs() {
  const searchParams = useSearchParams();

  const param = searchParams.get('tab');
  const activeTab: AdminTab = isAdminTab(param) ? param : DEFAULT_TAB;

  const setActiveTab = useCallback((tab: AdminTab) => {
    const params = new URLSearchParams(window.location.search);
    params.set('tab', tab);
    window.history.replaceState(null, '', `?${params.toString()}`);
  }, []);

  return { activeTab, setActiveTab };
}