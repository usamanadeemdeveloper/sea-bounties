'use client';

import type { CategoryInfo } from '@/features/catalog/types/catalog.types';
import { CategoryMobileCard } from './CategoryMobileCard';

interface CategoryMobileListProps {
  categories: CategoryInfo[];
  onEdit: (category: CategoryInfo) => void;
}

export function CategoryMobileList({ categories, onEdit }: CategoryMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {categories.map((cat) => (
        <CategoryMobileCard key={cat.id} category={cat} onEdit={onEdit} />
      ))}
    </div>
  );
}
