'use client';

import { FilterSelect, type FilterSelectOption } from '@/components/ui/filter-select';
import { SearchForm } from '@/components/ui/search-form';

export type { FilterSelectOption };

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
      <SearchForm
        value={search}
        onSearch={onSearchChange}
        placeholder={searchPlaceholder}
        className="flex-1"
      />

      <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
        {filterOptions && filterValue !== undefined && onFilterChange && (
          <FilterSelect
            value={filterValue}
            onValueChange={onFilterChange}
            options={filterOptions}
            className="sm:w-40"
          />
        )}

        {sortOptions && sortValue !== undefined && onSortChange && (
          <FilterSelect
            value={sortValue}
            onValueChange={onSortChange}
            options={sortOptions}
            className="sm:w-44"
          />
        )}
      </div>
    </div>
  );
}
