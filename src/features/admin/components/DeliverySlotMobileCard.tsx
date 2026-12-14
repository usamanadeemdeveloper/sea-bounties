import { Clock, Pencil } from 'lucide-react';
import type { DeliverySlotOption } from '@/features/catalog/types/catalog.types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';

interface DeliverySlotMobileCardProps {
  slot: DeliverySlotOption;
  onEdit: (slot: DeliverySlotOption) => void;
}

export function DeliverySlotMobileCard({ slot, onEdit }: DeliverySlotMobileCardProps) {
  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-bold text-ocean-950">
              <Clock className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
              <span className="truncate">{slot.label}</span>
            </p>
          </div>
          <Badge variant={slot.isActive !== false ? 'ocean' : 'coral'} className="shrink-0">
            {slot.isActive !== false ? 'Active' : 'Paused'}
          </Badge>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => onEdit(slot)}
          className="h-11 w-full"
        >
          <Pencil className="h-4 w-4" />
          Edit Slot
        </Button>
      </CardContent>
    </Card>
  );
}
