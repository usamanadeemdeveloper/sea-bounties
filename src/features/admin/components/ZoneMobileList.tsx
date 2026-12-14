'use client';

import type { DeliveryZone } from '@/features/catalog/types/catalog.types';
import { ZoneMobileCard } from './ZoneMobileCard';

interface ZoneMobileListProps {
  zones: DeliveryZone[];
  onEdit: (zone: DeliveryZone) => void;
}

export function ZoneMobileList({ zones, onEdit }: ZoneMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {zones.map((zone) => (
        <ZoneMobileCard key={zone.id} zone={zone} onEdit={onEdit} />
      ))}
    </div>
  );
}
