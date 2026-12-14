'use client';

import type { CutOption } from '@/features/catalog/types/catalog.types';
import { CutMobileCard } from './CutMobileCard';

interface CutMobileListProps {
  cutOptions: CutOption[];
  onEdit: (cut: CutOption) => void;
}

export function CutMobileList({ cutOptions, onEdit }: CutMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {cutOptions.map((cut) => (
        <CutMobileCard key={cut.id} cut={cut} onEdit={onEdit} />
      ))}
    </div>
  );
}
