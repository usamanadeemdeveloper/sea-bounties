import { fetchOrderedTable, fetchSingleRow, getSupabaseClient } from '@/lib/supabase/query';
import { unstable_cache } from 'next/cache';
import { DAILY_CATCH_CACHE_TAG } from '@/lib/cache/tags';
import type {
  CatchBatchItem,
  CategoryInfo,
  DeliverySlotOption,
  DeliveryZone,
  PaymentMethodOption,
  StoreSettings,
} from '../types/catalog.types';
import {
  FALLBACK_BATCHES,
  FALLBACK_CATEGORIES,
  FALLBACK_PAYMENT_METHODS,
  FALLBACK_SLOTS,
  FALLBACK_STORE_SETTINGS,
  FALLBACK_ZONES,
} from './catalog.fallbacks';
import {
  BATCH_SELECT,
  mapBatchRow,
  mapCategoryRow,
  mapPaymentMethodRow,
  mapSlotRow,
  mapStoreSettingsRow,
  mapZoneRow,
  type RawBatchRow,
} from './catalog.mappers';
import { CATALOG_TABLES } from './catalog.queries';

async function fetchActiveCatchBatchesUncached(): Promise<CatchBatchItem[]> {
  const supabase = await getSupabaseClient('public');
  if (!supabase) return FALLBACK_BATCHES;

  const { data, error } = await supabase
    .from(CATALOG_TABLES.batches.table)
    .select(BATCH_SELECT)
    .eq('is_active', true)
    .gt('remaining_grams', 0)
    .order(CATALOG_TABLES.batches.orderBy, { ascending: false })
    .limit(CATALOG_TABLES.batches.publicLimit);

  if (error || !data || data.length === 0) return FALLBACK_BATCHES;

  const mapped = (data as unknown as RawBatchRow[])
    .map(mapBatchRow)
    .filter((item): item is CatchBatchItem => item !== null);

  return mapped.length > 0 ? mapped : FALLBACK_BATCHES;
}

export const getActiveCatchBatches = unstable_cache(
  fetchActiveCatchBatchesUncached,
  ['active-catch-batches'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

export async function getCatchBatchBySlug(slug: string): Promise<CatchBatchItem | null> {
  const batches = await getActiveCatchBatches();
  const bySlug = new Map(batches.map((b) => [b.species.slug, b]));
  return bySlug.get(slug) ?? null;
}

export const getActiveCategories = unstable_cache(
  (): Promise<CategoryInfo[]> =>
    fetchOrderedTable({
      table: CATALOG_TABLES.categories.table,
      select: CATALOG_TABLES.categories.select,
      orderBy: CATALOG_TABLES.categories.orderBy,
      limit: CATALOG_TABLES.categories.publicLimit,
      eq: { is_active: true },
      fallback: FALLBACK_CATEGORIES,
      mapRow: mapCategoryRow,
      client: 'public',
    }),
  ['active-categories'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

export const getActiveDeliveryZones = unstable_cache(
  (): Promise<DeliveryZone[]> =>
    fetchOrderedTable({
      table: CATALOG_TABLES.deliveryZones.table,
      select: CATALOG_TABLES.deliveryZones.publicSelect,
      orderBy: CATALOG_TABLES.deliveryZones.orderBy,
      limit: CATALOG_TABLES.deliveryZones.publicLimit,
      eq: { is_active: true },
      fallback: FALLBACK_ZONES,
      mapRow: mapZoneRow,
      client: 'public',
    }),
  ['active-delivery-zones'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

export const getActiveDeliverySlots = unstable_cache(
  (): Promise<DeliverySlotOption[]> =>
    fetchOrderedTable({
      table: CATALOG_TABLES.deliverySlots.table,
      select: CATALOG_TABLES.deliverySlots.publicSelect,
      orderBy: CATALOG_TABLES.deliverySlots.orderBy,
      limit: CATALOG_TABLES.deliverySlots.publicLimit,
      eq: { is_active: true },
      fallback: FALLBACK_SLOTS,
      mapRow: mapSlotRow,
      client: 'public',
    }),
  ['active-delivery-slots'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

async function fetchStoreSettingsUncached(): Promise<StoreSettings> {
  const data = await fetchSingleRow<{
    hero_badge_text: string;
    harbor_notice: string;
    is_store_open: boolean;
  }>({
    table: CATALOG_TABLES.storeSettings.table,
    select: CATALOG_TABLES.storeSettings.select,
    eq: { id: CATALOG_TABLES.storeSettings.defaultId },
    client: 'public',
  });

  return data ? mapStoreSettingsRow(data) : FALLBACK_STORE_SETTINGS;
}

export const getStoreSettings = unstable_cache(
  fetchStoreSettingsUncached,
  ['store-settings'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

export const getActivePaymentMethods = unstable_cache(
  (): Promise<PaymentMethodOption[]> =>
    fetchOrderedTable({
      table: CATALOG_TABLES.paymentMethods.table,
      select: CATALOG_TABLES.paymentMethods.publicSelect,
      orderBy: CATALOG_TABLES.paymentMethods.orderBy,
      limit: CATALOG_TABLES.paymentMethods.publicLimit,
      eq: { is_active: true },
      fallback: FALLBACK_PAYMENT_METHODS,
      mapRow: mapPaymentMethodRow,
      client: 'public',
    }),
  ['active-payment-methods'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

async function fetchPaymentMethodBySlugUncached(
  slug: string
): Promise<PaymentMethodOption | null> {
  const active = await getActivePaymentMethods();
  const activeMatch = active.find((pm) => pm.slug === slug);
  if (activeMatch) return activeMatch;

  const data = await fetchSingleRow<Parameters<typeof mapPaymentMethodRow>[0]>({
    table: CATALOG_TABLES.paymentMethods.table,
    select: CATALOG_TABLES.paymentMethods.publicSelect,
    eq: { slug },
    client: 'admin',
  });

  if (!data) {
    return FALLBACK_PAYMENT_METHODS.find((pm) => pm.slug === slug) ?? null;
  }

  return mapPaymentMethodRow(data);
}

export const getPaymentMethodBySlug = unstable_cache(
  fetchPaymentMethodBySlugUncached,
  ['payment-method-by-slug'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

export async function getLiveCatalogStock(): Promise<{
  ok: boolean;
  stockById: Record<string, { remainingGrams: number; isActive: boolean }>;
  isStoreOpen: boolean;
}> {
  const supabase = await getSupabaseClient('public');
  if (!supabase) {
    return { ok: true, stockById: {}, isStoreOpen: true };
  }

  const [{ data: batches, error: batchesError }, { data: settings, error: settingsError }] =
    await Promise.all([
      supabase
        .from(CATALOG_TABLES.batches.table)
        .select('id, remaining_grams, is_active')
        .order(CATALOG_TABLES.batches.orderBy, { ascending: false })
        .limit(CATALOG_TABLES.batches.liveStockLimit),
      supabase
        .from(CATALOG_TABLES.storeSettings.table)
        .select(CATALOG_TABLES.storeSettings.stockSelect)
        .eq('id', CATALOG_TABLES.storeSettings.defaultId)
        .maybeSingle(),
    ]);

  if (batchesError || settingsError) {
    return { ok: false, stockById: {}, isStoreOpen: true };
  }

  const stockById: Record<string, { remainingGrams: number; isActive: boolean }> = {};
  for (const row of batches ?? []) {
    stockById[row.id] = {
      remainingGrams: row.remaining_grams,
      isActive: row.is_active,
    };
  }

  return {
    ok: true,
    stockById,
    isStoreOpen: settings?.is_store_open ?? true,
  };
}
