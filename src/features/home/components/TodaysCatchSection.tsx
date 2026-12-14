import { Suspense } from 'react';
import { CategorizedCatchSection } from '@/features/catalog/components/CategorizedCatchSection';
import type { CatchBatchItem, CategoryInfo } from '@/features/catalog/types/catalog.types';
import { Skeleton } from '@/components/ui/skeleton';
import type { ParsedHomeSearchParams } from '../lib/parseHomeSearchParams';
import type { HomeTranslations } from '../types/home.types';

interface TodaysCatchSectionProps {
  batches: CatchBatchItem[];
  categories: CategoryInfo[];
  filters: ParsedHomeSearchParams;
  t: HomeTranslations;
}

function CatchGridFallback() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, idx) => (
        <Skeleton key={idx} className="h-80 w-full rounded-3xl" />
      ))}
    </div>
  );
}

export function TodaysCatchSection({
  batches,
  categories,
  filters,
  t,
}: TodaysCatchSectionProps) {
  return (
    <section id="todays-catch" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ocean-600">
            {t.home.liveMorningInventory}
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-ocean-950 sm:text-3xl">
            {t.home.todaysFreshCatch}
          </h2>
        </div>
        <p className="text-sm text-ocean-900/70">{t.home.todaysCatchSub}</p>
      </div>

      <Suspense fallback={<CatchGridFallback />}>
        <CategorizedCatchSection
          batches={batches}
          categories={categories}
          initialCategory={filters.category}
          initialSearch={filters.catchSearch}
          initialSort={filters.sort}
        />
      </Suspense>
    </section>
  );
}
