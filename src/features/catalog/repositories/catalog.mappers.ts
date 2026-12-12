import type { Tables } from '@/lib/supabase/database.types';
import type {
  CatchBatchItem,
  CategoryInfo,
  CutOption,
  DeliverySlotOption,
  DeliveryZone,
  PaymentMethodOption,
  SpeciesInfo,
  StoreSettings,
} from '../types/catalog.types';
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

/* ---------- simple tables ---------- */

type CategoryRow = Pick<
  Tables<'categories'>,
  'id' | 'slug' | 'name' | 'description' | 'sort_order' | 'is_active' | 'translations'
>;
export const mapCategoryRow = (r: CategoryRow): CategoryInfo => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  description: r.description,
  sortOrder: r.sort_order,
  isActive: r.is_active,
  translations: r.translations ?? undefined,
});

export type CutRow = Pick<
  Tables<'cut_options'>,
  'id' | 'slug' | 'label' | 'description' | 'fee_per_kg_pkr' | 'sort_order' | 'translations'
>;
export const mapCutRow = (r: CutRow): CutOption => ({
  id: r.id,
  slug: r.slug,
  label: r.label,
  description: r.description,
  feePerKgPkr: r.fee_per_kg_pkr,
  sortOrder: r.sort_order,
  translations: r.translations ?? undefined,
});

type ZoneRow = Pick<
  Tables<'delivery_zones'>,
  'id' | 'slug' | 'name' | 'fee_pkr' | 'free_above_pkr' | 'estimated_window' | 'translations'
> & { is_active?: boolean };
export const mapZoneRow = (r: ZoneRow): DeliveryZone => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  feePkr: r.fee_pkr,
  freeAbovePkr: r.free_above_pkr,
  estimatedWindow: r.estimated_window,
  isActive: r.is_active,
  translations: r.translations ?? undefined,
});

type SlotRow = Pick<
  Tables<'delivery_slots'>,
  'id' | 'slug' | 'label' | 'sort_order' | 'translations'
> & { is_active?: boolean };
export const mapSlotRow = (r: SlotRow): DeliverySlotOption => ({
  id: r.id,
  slug: r.slug,
  label: r.label,
  sortOrder: r.sort_order,
  isActive: r.is_active,
  translations: r.translations ?? undefined,
});

type PaymentMethodRow = Pick<
  Tables<'payment_methods'>,
  | 'id' | 'slug' | 'label' | 'description' | 'requires_proof'
  | 'account_title' | 'account_number' | 'instructions' | 'sort_order' | 'translations'
> & { is_active?: boolean };
export const mapPaymentMethodRow = (r: PaymentMethodRow): PaymentMethodOption => ({
  id: r.id,
  slug: r.slug,
  label: r.label,
  description: r.description,
  requiresProof: r.requires_proof,
  accountTitle: r.account_title,
  accountNumber: r.account_number,
  instructions: r.instructions,
  sortOrder: r.sort_order,
  isActive: r.is_active,
  translations: r.translations ?? undefined,
});

type StoreSettingsRow = Pick<
  Tables<'store_settings'>,
  'hero_badge_text' | 'harbor_notice' | 'is_store_open'
>;
export const mapStoreSettingsRow = (r: StoreSettingsRow): StoreSettings => ({
  heroBadgeText: r.hero_badge_text,
  harborNotice: r.harbor_notice,
  isStoreOpen: r.is_store_open,
});

/* ---------- species ---------- */

type SpeciesCore = Pick<
  Tables<'species'>,
  | 'id' | 'slug' | 'name' | 'local_name' | 'category' | 'origin_waters'
  | 'description' | 'taste_profile' | 'image_url' | 'is_featured' | 'translations'
> & { categories: Pick<Tables<'categories'>, 'slug' | 'name'> | null };

const mapSpeciesCore = (s: SpeciesCore): SpeciesInfo => ({
  id: s.id,
  slug: s.slug,
  name: s.name,
  localName: s.local_name,
  category: s.categories?.slug ?? s.category,
  categoryName: s.categories?.name ?? s.category,
  originWaters: s.origin_waters,
  description: s.description,
  tasteProfile: s.taste_profile,
  imageUrl: s.image_url,
  isFeatured: s.is_featured,
  translations: s.translations ?? undefined,
});

export type RawSpeciesRow = SpeciesCore &
  Pick<Tables<'species'>, 'category_id'> & { species_cuts?: { cut_option_id: string }[] };

export const mapSpeciesRow = (s: RawSpeciesRow): SpeciesInfo => ({
  ...mapSpeciesCore(s),
  categoryId: s.category_id ?? undefined,
  allowedCutIds: (s.species_cuts ?? []).map((sc) => sc.cut_option_id),
});

/* ---------- batches ---------- */

export type RawBatchRow = Pick<
  Tables<'daily_batches'>,
  | 'id' | 'catch_date' | 'harbor_source' | 'boat_name' | 'price_per_kg_pkr'
  | 'total_grams' | 'remaining_grams' | 'min_order_grams' | 'is_active'
> & {
  species:
  | (SpeciesCore & { species_cuts: { cut_options: CutRow | null }[] })
  | null;
};

export function mapBatchRow(row: RawBatchRow): CatchBatchItem | null {
  if (!row.species) return null;

  const cuts = row.species.species_cuts
    .map((sc) => sc.cut_options)
    .filter((c): c is CutRow => c !== null)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(mapCutRow);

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
    species: mapSpeciesCore(row.species),
    allowedCuts: cuts.length > 0 ? cuts : [FALLBACK_CUTS.whole!],
  };
}