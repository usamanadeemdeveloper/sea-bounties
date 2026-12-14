'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { CatchBatchItem, CategoryInfo } from '../types/catalog.types';
import { type CatchSortOption, useCategoryFilter } from '../hooks/useCategoryFilter';
import { useLiveCatchBatches } from '../hooks/useLiveStock';
import { localizeCategory } from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Button } from '@/components/ui/Button';
import { FilterSelect } from '@/components/ui/filter-select';
import { PaginationBar } from '@/components/ui/pagination-bar';
import { SearchForm } from '@/components/ui/search-form';
import { CatchGrid } from './CatchGrid';

interface CategorizedCatchSectionProps {
  batches: CatchBatchItem[];
  categories: CategoryInfo[];
  initialCategory?: string;
  initialSearch?: string;
  initialSort?: CatchSortOption;
}

export function CategorizedCatchSection({
  batches,
  categories,
  initialCategory,
  initialSearch,
  initialSort,
}: CategorizedCatchSectionProps) {
  const { locale, isRtl, t } = useLocale();
  const router = useRouter();
  const urlSearchParams = useSearchParams();
  const liveBatches = useLiveCatchBatches(batches);

  const {
    selectedSlug,
    setSelectedSlug,
    search,
    setSearch,
    sortBy,
    setSortBy,
    page,
    setPage,
    totalPages,
    paginatedBatches,
    countsByCategory,
    hasActiveFilters,
    resetFilters,
  } = useCategoryFilter(liveBatches, categories, locale, {
    initialCategory,
    initialSearch,
    initialSort,
  });

  const syncUrlParams = useCallback(
    (updates: {
      catch?: string | null;
      category?: string | null;
      sort?: string | null;
    }) => {
      const params = new URLSearchParams(urlSearchParams.toString());
      for (const [key, val] of Object.entries(updates)) {
        if (!val || val === 'all' || val === 'featured') {
          params.delete(key);
        } else {
          params.set(key, val);
        }
      }
      const qs = params.toString();
      router.replace(qs ? `/?${qs}#todays-catch` : '/#todays-catch', { scroll: false });
    },
    [router, urlSearchParams]
  );

  const handleCategoryChange = useCallback(
    (slug: string) => {
      setSelectedSlug(slug);
      syncUrlParams({ category: slug });
    },
    [setSelectedSlug, syncUrlParams]
  );

  const handleSortChange = useCallback(
    (nextSort: CatchSortOption) => {
      setSortBy(nextSort);
      syncUrlParams({ sort: nextSort });
    },
    [setSortBy, syncUrlParams]
  );

  const handleClearSearch = useCallback(() => {
    setSearch('');
    syncUrlParams({ catch: null });
  }, [setSearch, syncUrlParams]);

  const handleResetAll = useCallback(() => {
    resetFilters();
    syncUrlParams({ catch: null, category: null, sort: null });
  }, [resetFilters, syncUrlParams]);

  const filterItems = useMemo(
    () => [
      { value: 'all', label: `${t.catalog.allCatch} (${countsByCategory.all ?? 0})` },
      ...categories.map((rawCat) => {
        const cat = localizeCategory(rawCat, locale);
        return {
          value: cat.slug,
          label: `${cat.name} (${countsByCategory[cat.slug] ?? 0})`,
        };
      }),
    ],
    [categories, countsByCategory, locale, t.catalog.allCatch]
  );

  const sortItems = useMemo<{ value: CatchSortOption; label: string }[]>(
    () => [
      { value: 'featured', label: t.catalog.sortFeatured },
      { value: 'price_asc', label: t.catalog.sortPriceAsc },
      { value: 'price_desc', label: t.catalog.sortPriceDesc },
      { value: 'stock_desc', label: t.catalog.sortStockDesc },
    ],
    [
      t.catalog.sortFeatured,
      t.catalog.sortPriceAsc,
      t.catalog.sortPriceDesc,
      t.catalog.sortStockDesc,
    ]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Mobile Category Select (< sm) */}
        <div className="sm:hidden">
          <FilterSelect
            value={selectedSlug}
            onValueChange={handleCategoryChange}
            options={filterItems}
            placeholder={t.catalog.filterPlaceholder}
            ariaLabel={t.catalog.filterPlaceholder}
            className="h-11 px-3.5 text-sm shadow-sm"
          />
        </div>

        {/* Tablet & Desktop Category Pills (sm+) */}
        <div className="hidden flex-wrap gap-2 sm:flex">
          {filterItems.map((item) => {
            const active = selectedSlug === item.value;
            return (
              <Button
                key={item.value}
                type="button"
                variant={active ? 'primary' : 'outline'}
                size="sm"
                onClick={() => handleCategoryChange(item.value)}
                className="rounded-full px-4"
              >
                {item.label}
              </Button>
            );
          })}
        </div>

        {/* Search (next/form URL query) & Sort Controls */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchForm
            value={search}
            action="/#todays-catch"
            paramName="catch"
            hiddenParams={{
              category: selectedSlug !== 'all' ? selectedSlug : undefined,
              sort: sortBy !== 'featured' ? sortBy : undefined,
              zone: urlSearchParams.get('zone') ?? undefined,
            }}
            onSearch={setSearch}
            onClear={handleClearSearch}
            placeholder={t.catalog.searchPlaceholder}
            clearLabel={t.catalog.clearFilters}
            className="flex-1 sm:w-64 lg:w-60"
          />

          <FilterSelect
            value={sortBy}
            onValueChange={handleSortChange}
            options={sortItems}
            ariaLabel={t.catalog.sortFeatured}
            className="shadow-sm sm:w-48"
          />
        </div>
      </div>

      <CatchGrid
        batches={paginatedBatches}
        emptyMessage={hasActiveFilters ? t.catalog.noMatchingCatch : undefined}
        resetLabel={hasActiveFilters ? t.catalog.clearFilters : undefined}
        onResetFilters={hasActiveFilters ? handleResetAll : undefined}
      />

      <PaginationBar
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        previousLabel={t.catalog.previous}
        nextLabel={t.catalog.next}
        pageLabel={t.catalog.pageLabel}
        ofLabel={t.catalog.ofLabel}
        isRtl={isRtl}
      />
    </div>
  );
}
