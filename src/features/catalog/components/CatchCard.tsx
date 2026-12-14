'use client';

import { memo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Anchor, ArrowLeft, ArrowRight } from 'lucide-react';
import type { CatchBatchItem } from '../types/catalog.types';
import { getRemainingStockPercent } from '../services/pricing.service';
import {
  formatPkrLocalized,
  formatWeightLocalized,
  localizeHarborSource,
  localizeSpecies,
} from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardFooter } from '@/components/ui/card';

interface CatchCardProps {
  item: CatchBatchItem;
  preload?: boolean;
}

export const CatchCard = memo(function CatchCard({ item, preload = false }: CatchCardProps) {
  const { locale, isRtl, t } = useLocale();
  const species = localizeSpecies(item.species, locale);
  const harborSource = localizeHarborSource(item.harborSource, locale);
  const stockPercent = getRemainingStockPercent(item);
  const isLowStock = stockPercent <= 35;

  return (
    <Card className="group flex flex-col justify-between gap-0 overflow-hidden rounded-2xl border border-sand-200 bg-white p-0 ring-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/catch/${item.species.slug}`}
        className="relative aspect-16/10 overflow-hidden bg-ocean-900"
      >
        <Image
          src={species.imageUrl}
          alt={`${species.name} (${species.localName}) fresh catch Karachi`}
          fill
          preload={preload}
          sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) calc(50vw - 2rem), 360px"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-ocean-950/60 to-transparent" />
        <div className="absolute inset-s-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="ocean">{species.localName}</Badge>
          {isLowStock && <Badge variant="coral">{t.catalog.lowStock}</Badge>}
        </div>
        <div className="absolute bottom-3 inset-e-3 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-extrabold text-ocean-950 shadow-sm backdrop-blur-sm">
          {formatPkrLocalized(item.pricePerKgPkr, locale)}
          <span className="font-normal text-ocean-700"> {t.catalog.perKg}</span>
        </div>
      </Link>

      <CardContent className="flex-1 space-y-3 p-4 sm:p-5">
        <div>
          <h3 className="text-lg font-extrabold tracking-tight text-ocean-950">
            <Link href={`/catch/${item.species.slug}`} className="hover:text-ocean-600">
              {species.name}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-ocean-900/75">
            {species.description}
          </p>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-xs text-ocean-700">
            <span className="inline-flex items-center gap-1 truncate">
              <Anchor className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
              <span className="truncate">{harborSource}</span>
            </span>
            <span className="shrink-0 font-semibold text-ocean-950">
              {formatWeightLocalized(item.remainingGrams, locale)} {t.catalog.leftSuffix}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
            <div
              className={`h-full rounded-full transition-all ${
                isLowStock ? 'bg-coral-500' : 'bg-ocean-600'
              }`}
              style={{ width: `${stockPercent}%` }}
            />
          </div>
        </div>
      </CardContent>

      <CardFooter className="justify-between border-t border-sand-100 bg-sand-50/50 px-4 py-3.5 sm:px-5">
        <span className="text-xs font-medium text-ocean-900/65">
          {item.allowedCuts.length}{' '}
          {item.allowedCuts.length === 1
            ? t.catalog.cutStyleSingular
            : t.catalog.cutStylePlural}
        </span>
        <Link
          href={`/catch/${item.species.slug}`}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ocean-800 transition-colors hover:text-coral-600"
        >
          <span>{t.catalog.selectWeightAndCut}</span>
          {isRtl ? (
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
          ) : (
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          )}
        </Link>
      </CardFooter>
    </Card>
  );
});
