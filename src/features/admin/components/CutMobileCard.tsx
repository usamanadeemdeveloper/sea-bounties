import { Pencil } from 'lucide-react';
import type { CutOption } from '@/features/catalog/types/catalog.types';
import { formatPkr } from '@/lib/formatters/currency';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';

interface CutMobileCardProps {
  cut: CutOption;
  onEdit: (cut: CutOption) => void;
}

export function CutMobileCard({ cut, onEdit }: CutMobileCardProps) {
  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ocean-950">{cut.label}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-ocean-900/65">
              {cut.description}
            </p>
          </div>
          <Badge variant="ocean" className="shrink-0">
            {cut.feePerKgPkr === 0 ? 'Free' : `+${formatPkr(cut.feePerKgPkr)}/kg`}
          </Badge>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(cut)}
          className="h-11 w-full"
        >
          <Pencil className="h-4 w-4" />
          Edit Cut Style
        </Button>
      </CardContent>
    </Card>
  );
}
