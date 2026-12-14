'use client';

import { useCallback, useMemo, useState } from 'react';
import type { CatchBatchItem } from '@/features/catalog/types/catalog.types';
import { getBatchStatus } from '../lib/batchFormatters';

export const BATCH_STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'live', label: 'Live Only' },
  { value: 'paused', label: 'Paused' },
  { value: 'sold_out', label: 'Sold Out' },
];

export const BATCH_SORT_OPTIONS = [
  { value: 'stock_asc', label: 'Sort: Low Stock First' },
  { value: 'price_desc', label: 'Sort: Price High–Low' },
  { value: 'price_asc', label: 'Sort: Price Low–High' },
  { value: 'name_asc', label: 'Sort: Name A–Z' },
];

export function useBatchManager(batches: CatchBatchItem[]) {
  const [editingBatch, setEditingBatch] = useState<CatchBatchItem | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('stock_asc');

  const visibleBatches = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = batches.filter((batch) => {
      const status = getBatchStatus(batch).key;
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!query) return true;
      return (
        batch.species.name.toLowerCase().includes(query) ||
        batch.species.localName.toLowerCase().includes(query) ||
        batch.harborSource.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price_desc':
          return b.pricePerKgPkr - a.pricePerKgPkr;
        case 'price_asc':
          return a.pricePerKgPkr - b.pricePerKgPkr;
        case 'name_asc':
          return a.species.name.localeCompare(b.species.name);
        case 'stock_asc':
        default:
          return a.remainingGrams - b.remainingGrams;
      }
    });
  }, [batches, search, statusFilter, sortBy]);

  const handleEditDialogOpenChange = useCallback((open: boolean) => {
    if (!open) setEditingBatch(null);
  }, []);

  return {
    editingBatch,
    setEditingBatch,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    visibleBatches,
    handleEditDialogOpenChange,
  };
}
