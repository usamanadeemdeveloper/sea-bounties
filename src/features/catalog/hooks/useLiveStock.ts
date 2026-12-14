'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CatchBatchItem } from '../types/catalog.types';
import { API_ENDPOINTS } from '@/lib/api/endpoints';

interface StockEntry {
  remainingGrams: number;
  isActive: boolean;
}

interface StockApiResponse {
  stockById?: Record<string, StockEntry>;
  isStoreOpen?: boolean;
}

const POLL_INTERVAL_MS = 15_000;

export function useLiveStockSnapshot() {
  const [stockById, setStockById] = useState<Record<string, StockEntry> | null>(null);
  const [isStoreOpen, setIsStoreOpen] = useState<boolean | null>(null);

  const refresh = useCallback(async () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      return;
    }
    try {
      const res = await fetch(API_ENDPOINTS.catalog.stock, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as StockApiResponse;
      if (data.stockById) setStockById(data.stockById);
      if (typeof data.isStoreOpen === 'boolean') setIsStoreOpen(data.isStoreOpen);
    } catch {
      // Keep last known snapshot on transient network hiccup
    }
  }, []);

  useEffect(() => {
    const initialTimer = setTimeout(() => {
      void refresh();
    }, 0);

    const interval = setInterval(() => {
      void refresh();
    }, POLL_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void refresh();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [refresh]);

  return { stockById, isStoreOpen, refresh };
}

export function useLiveCatchBatches(initialBatches: CatchBatchItem[]) {
  const { stockById } = useLiveStockSnapshot();

  return useMemo(() => {
    if (!stockById) return initialBatches;
    return initialBatches
      .map((batch) => {
        const live = stockById[batch.batchId];
        if (!live) return batch;
        return {
          ...batch,
          remainingGrams: live.isActive ? live.remainingGrams : 0,
        };
      })
      .filter((batch) => batch.remainingGrams >= batch.minOrderGrams);
  }, [initialBatches, stockById]);
}

export function useLiveCatchBatch(initialBatch: CatchBatchItem) {
  const { stockById } = useLiveStockSnapshot();

  return useMemo(() => {
    const live = stockById?.[initialBatch.batchId];
    if (!live) return initialBatch;
    return {
      ...initialBatch,
      remainingGrams: live.isActive ? live.remainingGrams : 0,
    };
  }, [initialBatch, stockById]);
}
