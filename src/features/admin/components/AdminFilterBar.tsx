'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface FilterSelectOption {
  value: string;
  label: string;
}

interface AdminFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  filterOptions?: FilterSelectOption[];
  sortValue?: string;
  onSortChange?: (value: string) => void;
  sortOptions?: FilterSelectOption[];
}

export function AdminFilterBar({
  search,
  onSearchChange,
  searchPlaceholder,
  filterValue,
  onFilterChange,
  filterOptions,
  sortValue,
  onSortChange,
  sortOptions,
}: AdminFilterBarProps) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ocean-900/45" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-10 rounded-xl border-sand-200 bg-white pl-9 text-sm text-ocean-950"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        {filterOptions && filterValue !== undefined && onFilterChange && (
          <Select
            value={filterValue}
            onValueChange={(v) => v && onFilterChange(v)}
            items={filterOptions}
          >
            <SelectTrigger className="h-10 w-full rounded-xl border-sand-200 bg-white text-xs font-semibold text-ocean-950 sm:w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {filterOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {sortOptions && sortValue !== undefined && onSortChange && (
          <Select
            value={sortValue}
            onValueChange={(v) => v && onSortChange(v)}
            items={sortOptions}
          >
            <SelectTrigger className="h-10 w-full rounded-xl border-sand-200 bg-white text-xs font-semibold text-ocean-950 sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  );
}
