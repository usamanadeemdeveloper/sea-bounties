'use client';

import type { CatchBatchItem, CategoryInfo } from '../types/catalog.types';
import { useCategoryFilter } from '../hooks/useCategoryFilter';
import { localizeCategory } from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Button } from '@/components/ui/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CatchGrid } from './CatchGrid';

interface CategorizedCatchSectionProps {
  batches: CatchBatchItem[];
  categories: CategoryInfo[];
}

export function CategorizedCatchSection({
  batches,
  categories,
}: CategorizedCatchSectionProps) {
  const { locale, t } = useLocale();
  const { selectedSlug, setSelectedSlug, filteredBatches, countsByCategory } =
    useCategoryFilter(batches, categories);

  const filterItems = [
    { value: 'all', label: `${t.catalog.allCatch} (${countsByCategory.all ?? 0})` },
    ...categories.map((rawCat) => {
      const cat = localizeCategory(rawCat, locale);
      return {
        value: cat.slug,
        label: `${cat.name} (${countsByCategory[cat.slug] ?? 0})`,
      };
    }),
  ];

  return (
    <div className="space-y-6">
      {/* Mobile Select Filter (< sm) */}
      <div className="sm:hidden">
        <Select
          value={selectedSlug}
          onValueChange={(value) => value && setSelectedSlug(value)}
          items={filterItems}
        >
          <SelectTrigger className="h-11 w-full rounded-xl border-sand-200 bg-white px-3.5 text-sm font-semibold text-ocean-950 shadow-sm">
            <SelectValue placeholder={t.catalog.filterPlaceholder} />
          </SelectTrigger>
          <SelectContent>
            {filterItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Tablet & Desktop Filter Pills (sm+) */}
      <div className="hidden flex-wrap gap-2 sm:flex">
        {filterItems.map((item) => {
          const active = selectedSlug === item.value;
          return (
            <Button
              key={item.value}
              type="button"
              variant={active ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setSelectedSlug(item.value)}
              className="rounded-full px-4"
            >
              {item.label}
            </Button>
          );
        })}
      </div>

      <CatchGrid batches={filteredBatches} />
    </div>
  );
}
