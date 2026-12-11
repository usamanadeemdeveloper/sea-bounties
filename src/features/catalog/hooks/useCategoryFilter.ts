'use client';

import { useMemo, useState } from 'react';
import type { CatchBatchItem, CategoryInfo } from '../types/catalog.types';

export function useCategoryFilter(batches: CatchBatchItem[], categories: CategoryInfo[]) {
  const [selectedSlug, setSelectedSlug] = useState<string>('all');

  const filteredBatches = useMemo(() => {
    if (selectedSlug === 'all') return batches;
    return batches.filter((b) => b.species.category === selectedSlug);
  }, [batches, selectedSlug]);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = { all: batches.length };
    for (const cat of categories) {
      map[cat.slug] = batches.filter((b) => b.species.category === cat.slug).length;
    }
    return map;
  }, [batches, categories]);

  return {
    selectedSlug,
    setSelectedSlug,
    filteredBatches,
    countsByCategory,
  };
}
