import type {
  CategoryInfo,
  CutOption,
  DeliverySlotOption,
  DeliveryZone,
  PaymentMethodOption,
  SpeciesInfo,
  StoreSettings,
} from '@/features/catalog/types/catalog.types';
import {
  CATEGORIES_BY_SLUG,
  CUTS_BY_SLUG,
  HARBORS,
  PAYMENTS_BY_SLUG,
  SLOTS_BY_SLUG,
  SPECIES_BY_SLUG,
  ZONES_BY_SLUG,
} from './catalogFallbacks';
import type { Locale } from './translations';

export function localizeSpecies(species: SpeciesInfo, locale: Locale): SpeciesInfo {
  if (locale === 'en') return species;
  const db = species.translations?.[locale];
  const fallback = SPECIES_BY_SLUG[species.slug]?.[locale];
  if (!db && !fallback) return species;
  return {
    ...species,
    name: db?.name || fallback?.name || species.name,
    localName: db?.localName || fallback?.localName || species.localName,
    originWaters: db?.originWaters || fallback?.originWaters || species.originWaters,
    description: db?.description || fallback?.description || species.description,
    tasteProfile: db?.tasteProfile || fallback?.tasteProfile || species.tasteProfile,
  };
}

export function localizeSpeciesName(slug: string, fallback: string, locale: Locale): string {
  if (locale === 'en') return fallback;
  return SPECIES_BY_SLUG[slug]?.[locale]?.name ?? fallback;
}

export function localizeCategory(category: CategoryInfo, locale: Locale): CategoryInfo {
  if (locale === 'en') return category;
  const db = category.translations?.[locale];
  const fallback = CATEGORIES_BY_SLUG[category.slug]?.[locale];
  if (!db && !fallback) return category;
  return {
    ...category,
    name: db?.name || fallback?.name || category.name,
    description: db?.description || fallback?.description || category.description,
  };
}

export function localizeCutOption(cut: CutOption, locale: Locale): CutOption {
  if (locale === 'en') return cut;
  const db = cut.translations?.[locale];
  const fallback = CUTS_BY_SLUG[cut.slug]?.[locale];
  if (!db && !fallback) return cut;
  return {
    ...cut,
    label: db?.label || fallback?.label || cut.label,
    description: db?.description || fallback?.description || cut.description,
  };
}

export function localizeHarborSource(source: string, locale: Locale): string {
  if (locale === 'en') return source;
  return HARBORS[source]?.[locale] ?? source;
}

export function localizeDeliveryZone(zone: DeliveryZone, locale: Locale): DeliveryZone {
  if (locale === 'en') return zone;
  const db = zone.translations?.[locale];
  const fallback = ZONES_BY_SLUG[zone.slug]?.[locale];
  if (!db && !fallback) return zone;
  return {
    ...zone,
    name: db?.name || fallback?.name || zone.name,
    estimatedWindow: db?.estimatedWindow || fallback?.estimatedWindow || zone.estimatedWindow,
  };
}

export function localizeDeliverySlot(slot: DeliverySlotOption, locale: Locale): DeliverySlotOption {
  if (locale === 'en') return slot;
  const db = slot.translations?.[locale];
  const fallback = SLOTS_BY_SLUG[slot.slug]?.[locale];
  if (!db && !fallback) return slot;
  return {
    ...slot,
    label: db?.label || fallback || slot.label,
  };
}

export function localizePaymentMethod(
  method: PaymentMethodOption,
  locale: Locale
): PaymentMethodOption {
  if (locale === 'en') return method;
  const db = method.translations?.[locale];
  const fallback = PAYMENTS_BY_SLUG[method.slug]?.[locale];
  if (!db && !fallback) return method;
  return {
    ...method,
    label: db?.label || fallback?.label || method.label,
    description: db?.description || fallback?.description || method.description,
    instructions: db?.instructions || fallback?.instructions || method.instructions,
  };
}

export function localizeStoreSettings(settings: StoreSettings, locale: Locale): StoreSettings {
  if (locale === 'en') return settings;
  const defaultBadge = 'Landed Daily at Keamari & Ibrahim Hyderi';
  if (settings.heroBadgeText !== defaultBadge) return settings;
  return {
    ...settings,
    heroBadgeText:
      locale === 'ur'
        ? 'کیماڑی اور ابراہیم حیدری سے روزانہ تازہ آمد'
        : 'Keamari aur Ibrahim Hyderi se rozana taza aamad',
  };
}

export function formatWeightLocalized(grams: number, locale: Locale): string {
  if (grams < 1000) {
    return locale === 'ur' ? `${grams} گرام` : `${grams} g`;
  }
  const kg = grams / 1000;
  const num = Number.isInteger(kg) ? `${kg}` : kg.toFixed(1);
  return locale === 'ur' ? `${num} کلو` : `${num} kg`;
}

export function formatPkrLocalized(amount: number, locale: Locale): string {
  const formatted = amount.toLocaleString('en-PK');
  return locale === 'ur' ? `${formatted} روپے` : `Rs. ${formatted}`;
}
