'use client';

import { useMemo, useState } from 'react';
import type { CatchBatchItem, CategoryInfo } from '../types/catalog.types';
import { localizeHarborSource, localizeSpecies } from '@/lib/i18n/catalogContent';
import type { Locale } from '@/lib/i18n/translations';

export type CatchSortOption = 'featured' | 'price_asc' | 'price_desc' | 'stock_desc';

const PAGE_SIZE = 6;

interface UseCategoryFilterOptions {
  initialCategory?: string;
  initialSearch?: string;
  initialSort?: CatchSortOption;
}

export function useCategoryFilter(
  batches: CatchBatchItem[],
  categories: CategoryInfo[],
  locale: Locale = 'en',
  options?: UseCategoryFilterOptions
) {
  const initCategory = options?.initialCategory || 'all';
  const initSearch = options?.initialSearch ?? '';
  const initSort = options?.initialSort ?? 'featured';

  const [selectedSlug, setSelectedSlugState] = useState<string>(initCategory);
  const [search, setSearchState] = useState<string>(initSearch);
  const [sortBy, setSortByState] = useState<CatchSortOption>(initSort);
  const [page, setPage] = useState<number>(1);

  const [prevInitSearch, setPrevInitSearch] = useState(initSearch);
  if (initSearch !== prevInitSearch) {
    setPrevInitSearch(initSearch);
    setSearchState(initSearch);
    setPage(1);
  }

  const [prevInitCategory, setPrevInitCategory] = useState(initCategory);
  if (initCategory !== prevInitCategory) {
    setPrevInitCategory(initCategory);
    setSelectedSlugState(initCategory);
    setPage(1);
  }

  const [prevInitSort, setPrevInitSort] = useState(initSort);
  if (initSort !== prevInitSort) {
    setPrevInitSort(initSort);
    setSortByState(initSort);
    setPage(1);
  }

  const setSelectedSlug = (slug: string) => {
    setSelectedSlugState(slug);
    setPage(1);
  };

  const setSearch = (value: string) => {
    setSearchState(value);
    setPage(1);
  };

  const setSortBy = (value: CatchSortOption) => {
    setSortByState(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSelectedSlugState('all');
    setSearchState('');
    setSortByState('featured');
    setPage(1);
  };

  const filteredBatches = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = batches.filter((batch) => {
      if (selectedSlug !== 'all' && batch.species.category !== selectedSlug) {
        return false;
      }
      if (!query) return true;

      const localizedSp = localizeSpecies(batch.species, locale);
      const localizedHarbor = localizeHarborSource(batch.harborSource, locale);

      return (
        batch.species.name.toLowerCase().includes(query) ||
        batch.species.localName.toLowerCase().includes(query) ||
        localizedSp.name.toLowerCase().includes(query) ||
        localizedSp.localName.toLowerCase().includes(query) ||
        batch.harborSource.toLowerCase().includes(query) ||
        localizedHarbor.toLowerCase().includes(query)
      );
    });

    if (sortBy === 'featured') {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return a.pricePerKgPkr - b.pricePerKgPkr;
        case 'price_desc':
          return b.pricePerKgPkr - a.pricePerKgPkr;
        case 'stock_desc':
          return b.remainingGrams - a.remainingGrams;
        default:
          return 0;
      }
    });
  }, [batches, selectedSlug, search, sortBy, locale]);

  const totalPages = Math.max(1, Math.ceil(filteredBatches.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedBatches = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredBatches.slice(start, start + PAGE_SIZE);
  }, [filteredBatches, safePage]);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = { all: batches.length };
    for (const cat of categories) {
      map[cat.slug] = 0;
    }
    for (const batch of batches) {
      const slug = batch.species.category;
      map[slug] = (map[slug] ?? 0) + 1;
    }
    return map;
  }, [batches, categories]);

  const hasActiveFilters = selectedSlug !== 'all' || search.trim().length > 0;

  return {
    selectedSlug,
    setSelectedSlug,
    search,
    setSearch,
    sortBy,
    setSortBy,
    page: safePage,
    setPage,
    totalPages,
    filteredBatches,
    paginatedBatches,
    countsByCategory,
    hasActiveFilters,
    resetFilters,
  };
}
