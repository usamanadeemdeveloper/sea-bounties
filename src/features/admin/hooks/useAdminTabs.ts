'use client';

import { useState } from 'react';

export type AdminTab =
  | 'batches'
  | 'orders'
  | 'species'
  | 'categories'
  | 'cuts'
  | 'zones'
  | 'payments'
  | 'team'
  | 'settings';

export function useAdminTabs() {
  const [activeTab, setActiveTab] = useState<AdminTab>('batches');
  return { activeTab, setActiveTab };
}
