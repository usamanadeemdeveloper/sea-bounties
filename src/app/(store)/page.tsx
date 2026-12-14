import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { DeliveryZonesSection } from '@/features/catalog/components/DeliveryZonesSection';
import {
  getActiveCatchBatches,
  getActiveCategories,
  getActiveDeliveryZones,
  getStoreSettings,
} from '@/features/catalog/repositories/catalog.repository';
import { HeroSection } from '@/features/home/components/HeroSection';
import { HowItWorksSection } from '@/features/home/components/HowItWorksSection';
import { StoreStatusBanner } from '@/features/home/components/StoreStatusBanner';
import { TodaysCatchSection } from '@/features/home/components/TodaysCatchSection';
import {
  parseHomeSearchParams,
  type RawHomeSearchParams,
} from '@/features/home/lib/parseHomeSearchParams';
import { getSiteUrl } from '@/lib/config/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { localizeStoreSettings } from '@/lib/i18n/catalogContent';
import { getServerTranslations } from '@/lib/i18n/server';
import { buildLocalBusinessJsonLd } from '@/lib/seo/structuredData';

interface HomePageProps {
  searchParams: Promise<RawHomeSearchParams>;
}

function ZonesFallback() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
        ))}
      </div>
    </section>
  );
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [params, batches, categories, zones, rawSettings, { locale, t }] =
    await Promise.all([
      searchParams,
      getActiveCatchBatches(),
      getActiveCategories(),
      getActiveDeliveryZones(),
      getStoreSettings(),
      getServerTranslations(),
    ]);

  const filters = parseHomeSearchParams(params);
  const settings = localizeStoreSettings(rawSettings, locale);
  const jsonLd = buildLocalBusinessJsonLd(getSiteUrl());

  return (
    <>
      <JsonLd data={jsonLd} />
      <StoreStatusBanner settings={settings} t={t} />
      <HeroSection
        settings={settings}
        t={t}
        batchCount={batches.length}
        zoneCount={zones.length}
      />
      <TodaysCatchSection
        batches={batches}
        categories={categories}
        filters={filters}
        t={t}
      />
      <HowItWorksSection t={t} />
      <Suspense fallback={<ZonesFallback />}>
        <DeliveryZonesSection zones={zones} initialSearch={filters.zoneSearch} />
      </Suspense>
    </>
  );
}
