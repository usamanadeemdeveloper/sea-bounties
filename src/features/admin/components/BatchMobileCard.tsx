import { Anchor, Pencil } from 'lucide-react';
import type { CatchBatchItem } from '@/features/catalog/types/catalog.types';
import { formatPkr } from '@/lib/formatters/currency';
import { formatWeight } from '@/lib/formatters/weight';
import { getBatchStatus } from '../lib/batchFormatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';

interface BatchMobileCardProps {
  batch: CatchBatchItem;
  onEdit: (batch: CatchBatchItem) => void;
}

export function BatchMobileCard({ batch, onEdit }: BatchMobileCardProps) {
  const status = getBatchStatus(batch);
  const stockPercent =
    batch.totalGrams > 0
      ? Math.min(100, Math.round((batch.remainingGrams / batch.totalGrams) * 100))
      : 0;

  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-ocean-950">
              {batch.species.name}
            </p>
            <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ocean-900/65">
              <Anchor className="h-3 w-3 shrink-0 text-ocean-600" />
              <span className="truncate">{batch.harborSource}</span>
            </p>
          </div>
          <Badge variant={status.variant} className="shrink-0">
            {status.label}
          </Badge>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-ocean-900/70">
              Remaining:{' '}
              <strong className="text-ocean-950">
                {formatWeight(batch.remainingGrams)}
              </strong>{' '}
              / {formatWeight(batch.totalGrams)}
            </span>
            <span className="shrink-0 font-bold text-ocean-900">
              {formatPkr(batch.pricePerKgPkr)}/kg
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
            <div
              className="h-full rounded-full bg-ocean-600 transition-all"
              style={{ width: `${stockPercent}%` }}
            />
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(batch)}
          className="h-11 w-full"
        >
          <Pencil className="h-4 w-4" />
          Edit Stock &amp; Price
        </Button>
      </CardContent>
    </Card>
  );
}
