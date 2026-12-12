import type { CatchBatchItem } from '../types/catalog.types';
import { CatchCard } from './CatchCard';

interface CatchGridProps {
  batches: CatchBatchItem[];
}

export function CatchGrid({ batches }: CatchGridProps) {
  if (batches.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-200 bg-white p-12 text-center">
        <p className="text-base font-medium text-ocean-900">
          Today&apos;s morning catch is sold out. Boats land at 5:30 AM tomorrow.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {batches.map((batch) => (
        <CatchCard key={batch.batchId} item={batch} />
      ))}
    </div>
  );
}
