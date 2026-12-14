'use client';

import type { DeliverySlotOption } from '@/features/catalog/types/catalog.types';
import { DeliverySlotMobileCard } from './DeliverySlotMobileCard';

interface DeliverySlotMobileListProps {
  slots: DeliverySlotOption[];
  onEdit: (slot: DeliverySlotOption) => void;
}

export function DeliverySlotMobileList({ slots, onEdit }: DeliverySlotMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {slots.map((slot) => (
        <DeliverySlotMobileCard key={slot.id} slot={slot} onEdit={onEdit} />
      ))}
    </div>
  );
}
