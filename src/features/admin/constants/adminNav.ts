import type { AdminTab } from '../hooks/useAdminTabs';

export interface AdminNavItemConfig {
  value: AdminTab;
  label: string;
  badgeKey?: 'batches' | 'orders' | 'species' | 'categories' | 'cuts' | 'zones' | 'payments' | 'security' | 'team';
}

export interface AdminNavGroupConfig {
  group: string;
  items: AdminNavItemConfig[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroupConfig[] = [
  {
    group: 'Operations',
    items: [
      { value: 'batches', label: 'Morning Batches', badgeKey: 'batches' },
      { value: 'orders', label: 'Orders', badgeKey: 'orders' },
    ],
  },
  {
    group: 'Catalog',
    items: [
      { value: 'species', label: 'Fish Species', badgeKey: 'species' },
      { value: 'categories', label: 'Categories', badgeKey: 'categories' },
      { value: 'cuts', label: 'Cut Styles', badgeKey: 'cuts' },
    ],
  },
  {
    group: 'Logistics & Pay',
    items: [
      { value: 'zones', label: 'Karachi Zones', badgeKey: 'zones' },
      { value: 'payments', label: 'Payments', badgeKey: 'payments' },
      { value: 'settings', label: 'Slots & Banner' },
    ],
  },
  {
    group: 'Security & Team',
    items: [
      { value: 'security', label: 'Security', badgeKey: 'security' },
      { value: 'team', label: 'Admin Team', badgeKey: 'team' },
    ],
  },
];
