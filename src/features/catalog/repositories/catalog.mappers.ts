import type { CatchBatchItem, LocaleTranslationsMap } from '../types/catalog.types';
import { FALLBACK_CUTS } from './catalog.fallbacks';

export const BATCH_SELECT = `
  id,
  catch_date,
  harbor_source,
  boat_name,
  price_per_kg_pkr,
  total_grams,
  remaining_grams,
  min_order_grams,
  is_active,
  species:species_id (
    id,
    slug,
    name,
    local_name,
    category,
    origin_waters,
    description,
    taste_profile,
    image_url,
    is_featured,
    translations,
    categories:category_id (
      slug,
      name
    ),
    species_cuts (
      cut_options (
        id,
        slug,
        label,
        description,
        fee_per_kg_pkr,
        sort_order,
        translations
      )
    )
  )
`;

export interface RawBatchRow {
  id: string;
  catch_date: string;
  harbor_source: string;
  boat_name: string | null;
  price_per_kg_pkr: number;
  total_grams: number;
  remaining_grams: number;
  min_order_grams: number;
  is_active?: boolean;
  species: {
    id: string;
    slug: string;
    name: string;
    local_name: string;
    category: string;
    origin_waters: string;
    description: string;
    taste_profile: string;
    image_url: string;
    is_featured: boolean;
    translations?: LocaleTranslationsMap | null;
    categories?: {
      slug: string;
      name: string;
    } | null;
    species_cuts: {
      cut_options: {
        id: string;
        slug: string;
        label: string;
        description: string;
        fee_per_kg_pkr: number;
        sort_order: number;
        translations?: LocaleTranslationsMap | null;
      } | null;
    }[];
  } | null;
}

export function mapBatchRow(row: RawBatchRow): CatchBatchItem | null {
  if (!row.species) return null;

  const cuts = row.species.species_cuts
    .map((sc) => sc.cut_options)
    .filter((c): c is NonNullable<typeof c> => c !== null)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      label: c.label,
      description: c.description,
      feePerKgPkr: c.fee_per_kg_pkr,
      translations: c.translations ?? undefined,
    }));

  return {
    batchId: row.id,
    catchDate: row.catch_date,
    harborSource: row.harbor_source,
    boatName: row.boat_name,
    pricePerKgPkr: row.price_per_kg_pkr,
    totalGrams: row.total_grams,
    remainingGrams: row.remaining_grams,
    minOrderGrams: row.min_order_grams,
    isActive: row.is_active,
    species: {
      id: row.species.id,
      slug: row.species.slug,
      name: row.species.name,
      localName: row.species.local_name,
      category: row.species.categories?.slug ?? row.species.category,
      categoryName: row.species.categories?.name ?? row.species.category,
      originWaters: row.species.origin_waters,
      description: row.species.description,
      tasteProfile: row.species.taste_profile,
      imageUrl: row.species.image_url,
      isFeatured: row.species.is_featured,
      translations: row.species.translations ?? undefined,
    },
    allowedCuts: cuts.length > 0 ? cuts : [FALLBACK_CUTS.whole!],
  };
}
