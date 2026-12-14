'use client';

import type { CatchBatchItem } from '@/features/catalog/types/catalog.types';
import { BatchMobileCard } from './BatchMobileCard';

interface BatchMobileListProps {
  batches: CatchBatchItem[];
  onEdit: (batch: CatchBatchItem) => void;
}

export function BatchMobileList({ batches, onEdit }: BatchMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {batches.map((batch) => (
        <BatchMobileCard key={batch.batchId} batch={batch} onEdit={onEdit} />
      ))}
    </div>
  );
}
