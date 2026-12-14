import type { CatchBatchItem } from '../types/catalog.types';
import { Button } from '@/components/ui/Button';
import { CatchCard } from './CatchCard';

interface CatchGridProps {
  batches: CatchBatchItem[];
  emptyMessage?: string;
  resetLabel?: string;
  onResetFilters?: () => void;
}

export function CatchGrid({
  batches,
  emptyMessage,
  resetLabel,
  onResetFilters,
}: CatchGridProps) {
  if (batches.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sand-200 bg-white p-12 text-center">
        <p className="text-base font-medium text-ocean-900">
          {emptyMessage ??
            "Today's morning catch is sold out. Boats land at 5:30 AM tomorrow."}
        </p>
        {onResetFilters && resetLabel && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onResetFilters}
            className="mt-4"
          >
            {resetLabel}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {batches.map((batch, index) => (
        <CatchCard key={batch.batchId} item={batch} preload={index === 0} />
      ))}
    </div>
  );
}
