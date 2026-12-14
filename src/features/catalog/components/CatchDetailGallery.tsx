import { ImageLightbox } from '@/components/ui/ImageLightbox';
import { formatWeightLocalized } from '@/lib/i18n/catalogContent';
import type { AppLocale, Translations } from '@/lib/i18n/types';
import type { LocalizedHarborSource, LocalizedSpecies } from '../types/catchDetail.types';

interface CatchDetailGalleryProps {
  species: LocalizedSpecies;
  harborSource: LocalizedHarborSource;
  remainingGrams: number;
  locale: AppLocale;
  t: Translations;
}

export function CatchDetailGallery({
  species,
  harborSource,
  remainingGrams,
  locale,
  t,
}: CatchDetailGalleryProps) {
  return (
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
            {formatWeightLocalized(remainingGrams, locale)}
          </p>
        </div>
      </div>
    </div>
  );
}
