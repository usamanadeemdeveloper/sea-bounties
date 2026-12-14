import { Anchor, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { formatPkrLocalized } from '@/lib/i18n/catalogContent';
import type { AppLocale, Translations } from '@/lib/i18n/types';
import type { LocalizedSpecies } from '../types/catchDetail.types';

interface CatchDetailHeaderProps {
  species: LocalizedSpecies;
  pricePerKgPkr: number;
  locale: AppLocale;
  t: Translations;
}

export function CatchDetailHeader({
  species,
  pricePerKgPkr,
  locale,
  t,
}: CatchDetailHeaderProps) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="ocean">{species.localName}</Badge>
        <Badge variant="sand">{species.originWaters}</Badge>
      </div>
      <h1 className="mt-3 text-3xl font-extrabold text-ocean-950 sm:text-4xl">
        {species.name}
      </h1>
      <p className="mt-2 text-2xl font-bold text-ocean-800">
        {formatPkrLocalized(pricePerKgPkr, locale)}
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
  );
}
