import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Anchor, ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import {
  getActiveCatchBatches,
  getCatchBatchBySlug,
} from '@/features/catalog/repositories/catalog.repository';
import { CatchConfigurator } from '@/features/catalog/components/CatchConfigurator';
import { formatPkr } from '@/lib/formatters/currency';
import {
  formatPkrLocalized,
  formatWeightLocalized,
  localizeHarborSource,
  localizeSpecies,
} from '@/lib/i18n/catalogContent';
import { buildProductJsonLd } from '@/lib/seo/structuredData';
import { getSiteUrl } from '@/lib/config/site';
import { getServerTranslations } from '@/lib/i18n/server';
import { Badge } from '@/components/ui/Badge';
import { ImageLightbox } from '@/components/ui/ImageLightbox';

interface CatchDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = true;

export async function generateStaticParams() {
  const batches = await getActiveCatchBatches();
  return batches.map((b) => ({ slug: b.species.slug }));
}

export async function generateMetadata({ params }: CatchDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getCatchBatchBySlug(slug);
  if (!item) {
    return { title: 'Catch Not Found' };
  }

  return {
    title: `${item.species.name} (${item.species.localName}) — Fresh Catch Karachi`,
    description: `${item.species.description} Order online at ${formatPkr(item.pricePerKgPkr)}/kg with chilled Karachi delivery.`,
  };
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
  const productJsonLd = buildProductJsonLd(item, getSiteUrl());

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <Link
        href="/#todays-catch"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-800 hover:text-coral-600"
      >
        {isRtl ? <ArrowRight className="h-4 w-4" /> : <ArrowLeft className="h-4 w-4" />}
        {t.catalog.backToTodaysCatch}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <ImageLightbox
            src={species.imageUrl}
            alt={`${species.name} (${species.localName})`}
            preload
            className="aspect-16/11 rounded-2xl border border-sand-200 bg-ocean-900"
          />

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-sand-200 bg-white p-4 text-xs">
            <div>
              <span className="text-ocean-900/60">{t.catalog.harborLanding}</span>
              <p className="mt-0.5 font-semibold text-ocean-950">{harborSource}</p>
            </div>
            <div>
              <span className="text-ocean-900/60">{t.catalog.remainingToday}</span>
              <p className="mt-0.5 font-semibold text-ocean-950">
                {formatWeightLocalized(item.remainingGrams, locale)}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="ocean">{species.localName}</Badge>
              <Badge variant="sand">{species.originWaters}</Badge>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-ocean-950 sm:text-4xl">
              {species.name}
            </h1>
            <p className="mt-2 text-2xl font-bold text-ocean-800">
              {formatPkrLocalized(item.pricePerKgPkr, locale)}
              <span className="text-sm font-normal text-ocean-600">
                {' '}
                {t.catalog.basePriceSuffix}
              </span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ocean-900/80">
              {species.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-ocean-800">
              <span className="inline-flex items-center gap-1.5">
                <Anchor className="h-4 w-4" />
                {t.catalog.tastePrefix} {species.tasteProfile}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4" />
                {t.catalog.zeroAmmonia}
              </span>
            </div>
          </div>

          <CatchConfigurator item={item} />
        </div>
      </div>
    </div>
  );
}
