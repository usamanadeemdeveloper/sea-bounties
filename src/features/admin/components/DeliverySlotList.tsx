'use client';

import type { DeliverySlotOption } from '@/features/catalog/types/catalog.types';
import { DeliverySlotMobileList } from './DeliverySlotMobileList';
import { DeliverySlotTable } from './DeliverySlotTable';

interface DeliverySlotListProps {
  slots: DeliverySlotOption[];
  onEdit: (slot: DeliverySlotOption) => void;
}

export function DeliverySlotList({ slots, onEdit }: DeliverySlotListProps) {
  return (
    <>
      <DeliverySlotMobileList slots={slots} onEdit={onEdit} />
      <DeliverySlotTable slots={slots} onEdit={onEdit} />
    </>
  );
}
