import type { CatchBatchItem } from '@/features/catalog/types/catalog.types';

export function getBatchStatus(batch: CatchBatchItem) {
  if (batch.isActive === false) {
    return { key: 'paused', label: 'Paused', variant: 'sand' as const };
  }
  if (batch.remainingGrams <= 0) {
    return { key: 'sold_out', label: 'Sold Out', variant: 'coral' as const };
  }
  return { key: 'live', label: 'Live', variant: 'ocean' as const };
}
