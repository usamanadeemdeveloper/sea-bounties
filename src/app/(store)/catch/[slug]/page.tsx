import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCatchBatchBySlug } from '@/features/catalog/repositories/catalog.repository';
import { BackToCatchLink } from '@/features/catalog/components/BackToCatchLink';
import { CatchConfigurator } from '@/features/catalog/components/CatchConfigurator';
import { CatchDetailGallery } from '@/features/catalog/components/CatchDetailGallery';
import { CatchDetailHeader } from '@/features/catalog/components/CatchDetailHeader';
import { buildCatchMetadata } from '@/features/catalog/lib/catchMetadata';
import { JsonLd } from '@/components/seo/JsonLd';
import { localizeHarborSource, localizeSpecies } from '@/lib/i18n/catalogContent';
import { getServerTranslations } from '@/lib/i18n/server';
import { buildProductJsonLd } from '@/lib/seo/structuredData';
import { getSiteUrl } from '@/lib/config/site';

interface CatchDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CatchDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildCatchMetadata(await getCatchBatchBySlug(slug));
}

export default async function CatchDetailPage({ params }: CatchDetailPageProps) {
  const { slug } = await params;
  const [item, { locale, isRtl, t }] = await Promise.all([
    getCatchBatchBySlug(slug),
    getServerTranslations(),
  ]);

  if (!item) {
    notFound();
  }

  const species = localizeSpecies(item.species, locale);
  const harborSource = localizeHarborSource(item.harborSource, locale);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd data={buildProductJsonLd(item, getSiteUrl())} />
      <BackToCatchLink isRtl={isRtl} t={t} />

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <CatchDetailGallery
          species={species}
          harborSource={harborSource}
          remainingGrams={item.remainingGrams}
          locale={locale}
          t={t}
        />

        <div className="space-y-6">
          <CatchDetailHeader
            species={species}
            pricePerKgPkr={item.pricePerKgPkr}
            locale={locale}
            t={t}
          />
          <CatchConfigurator item={item} />
        </div>
      </div>
    </div>
  );
}
