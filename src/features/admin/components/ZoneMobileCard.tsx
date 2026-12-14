import { MapPin, Pencil } from 'lucide-react';
import type { DeliveryZone } from '@/features/catalog/types/catalog.types';
import { formatPkr } from '@/lib/formatters/currency';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';

interface ZoneMobileCardProps {
  zone: DeliveryZone;
  onEdit: (zone: DeliveryZone) => void;
}

export function ZoneMobileCard({ zone, onEdit }: ZoneMobileCardProps) {
  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-bold text-ocean-950">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
              <span className="truncate">{zone.name}</span>
            </p>
            <p className="mt-0.5 line-clamp-2 text-xs text-ocean-900/65">
              {zone.estimatedWindow}
            </p>
          </div>
          <Badge variant={zone.isActive !== false ? 'ocean' : 'coral'} className="shrink-0">
            {zone.isActive !== false ? 'Active' : 'Paused'}
          </Badge>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-ocean-900">
          <span>
            Fee: <strong>{formatPkr(zone.feePkr)}</strong>
          </span>
          <span className="shrink-0 text-ocean-600">
            {zone.freeAbovePkr ? `Free above ${formatPkr(zone.freeAbovePkr)}` : 'Standard fee'}
          </span>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(zone)}
          className="h-11 w-full"
        >
          <Pencil className="h-4 w-4" />
          Edit Zone
        </Button>
      </CardContent>
    </Card>
  );
}
