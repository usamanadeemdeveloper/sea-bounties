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
      map[cat.slug] = 0;
    }
    for (const batch of batches) {
      const slug = batch.species.category;
      map[slug] = (map[slug] ?? 0) + 1;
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
