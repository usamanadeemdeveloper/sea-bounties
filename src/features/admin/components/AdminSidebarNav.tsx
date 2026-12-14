'use client';

import type { AdminTab } from '../hooks/useAdminTabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface AdminNavGroup {
  group: string;
  items: {
    value: AdminTab;
    label: string;
    badge?: number;
  }[];
}

export interface AdminSelectItem {
  value: AdminTab;
  label: string;
}

interface AdminSidebarNavProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  navGroups: AdminNavGroup[];
  selectItems: AdminSelectItem[];
}

export function AdminMobileNavSelect({
  activeTab,
  onSelectTab,
  selectItems,
}: Pick<AdminSidebarNavProps, 'activeTab' | 'onSelectTab' | 'selectItems'>) {
  return (
    <div className="md:hidden">
      <Select
        value={activeTab}
        onValueChange={(value) => value && onSelectTab(value as AdminTab)}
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
  );
}

export function AdminSidebarNav({
  activeTab,
  onSelectTab,
  navGroups,
}: Pick<AdminSidebarNavProps, 'activeTab' | 'onSelectTab' | 'navGroups'>) {
  return (
    <aside className="hidden w-56 shrink-0 rounded-2xl border border-sand-200 bg-white p-3 shadow-sm md:sticky md:top-6 md:block">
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
                  onClick={() => onSelectTab(item.value)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-ocean-900 text-white shadow-sm'
                      : 'text-ocean-900/80 hover:bg-sand-100 hover:text-ocean-950'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-sand-100 text-ocean-900/70'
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
  );
}
