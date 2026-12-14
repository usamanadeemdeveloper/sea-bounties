'use client';

import type { SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { SpeciesMobileCard } from './SpeciesMobileCard';

interface SpeciesMobileListProps {
  speciesList: SpeciesInfo[];
  onEdit: (species: SpeciesInfo) => void;
}

export function SpeciesMobileList({ speciesList, onEdit }: SpeciesMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {speciesList.map((sp) => (
        <SpeciesMobileCard key={sp.id} species={sp} onEdit={onEdit} />
      ))}
    </div>
  );
}
