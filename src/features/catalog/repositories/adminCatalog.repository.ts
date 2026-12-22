import {
  deleteWhere,
  fetchOrderedTable,
  fetchSingleRow,
  getSupabaseClient,
  insertAndSelectId,
  insertRow,
  updateById,
  upsertRow,
} from '@/lib/supabase/query';
import type { Database } from '@/lib/supabase/database.types';
import type {
  CatchBatchItem,
  CategoryInfo,
  CutOption,
  DeliverySlotOption,
  DeliveryZone,
  PaymentMethodOption,
  SpeciesInfo,
} from '../types/catalog.types';
import {
  asActive,
  FALLBACK_BATCHES,
  FALLBACK_CATEGORIES,
  FALLBACK_CUTS,
  FALLBACK_PAYMENT_METHODS,
  FALLBACK_SLOTS,
  FALLBACK_ZONES,
} from './catalog.fallbacks';
import {
  BATCH_SELECT,
  mapBatchRow,
  mapCategoryRow,
  mapCutRow,
  mapPaymentMethodRow,
  mapSlotRow,
  mapSpeciesRow,
  mapZoneRow,
  type RawBatchRow,
  type RawSpeciesRow,
} from './catalog.mappers';
import { CATALOG_TABLES } from './catalog.queries';

type Tables = Database['public']['Tables'];

export async function getAdminCatchBatches(): Promise<CatchBatchItem[]> {
  const supabase = await getSupabaseClient('server');
  if (!supabase) {
    return asActive(FALLBACK_BATCHES);
  }

  const { data, error } = await supabase
    .from(CATALOG_TABLES.batches.table)
    .select(BATCH_SELECT)
    .order(CATALOG_TABLES.batches.orderBy, { ascending: false })
    .limit(CATALOG_TABLES.batches.adminLimit);

  if (error || !data || data.length === 0) {
    return asActive(FALLBACK_BATCHES);
  }

  const mapped = (data as unknown as RawBatchRow[])
    .map(mapBatchRow)
    .filter((item): item is CatchBatchItem => item !== null);

  return mapped.length > 0 ? mapped : asActive(FALLBACK_BATCHES);
}

export function getAdminCategories(): Promise<CategoryInfo[]> {
  return fetchOrderedTable({
    table: CATALOG_TABLES.categories.table,
    select: CATALOG_TABLES.categories.select,
    orderBy: CATALOG_TABLES.categories.orderBy,
    limit: CATALOG_TABLES.categories.adminLimit,
    fallback: FALLBACK_CATEGORIES,
    mapRow: mapCategoryRow,
  });
}

export function getAllSpecies(): Promise<SpeciesInfo[]> {
  return fetchOrderedTable<RawSpeciesRow, SpeciesInfo>({
    table: CATALOG_TABLES.species.table,
    select: CATALOG_TABLES.species.select,
    orderBy: CATALOG_TABLES.species.orderBy,
    limit: CATALOG_TABLES.species.adminLimit,
    fallback: () =>
      FALLBACK_BATCHES.map((b) => ({
        ...b.species,
        allowedCutIds: b.allowedCuts.map((c) => c.id),
      })),
    mapRow: mapSpeciesRow,
  });
}

export function getAllCutOptions(): Promise<CutOption[]> {
  return fetchOrderedTable({
    table: CATALOG_TABLES.cutOptions.table,
    select: CATALOG_TABLES.cutOptions.select,
    orderBy: CATALOG_TABLES.cutOptions.orderBy,
    limit: CATALOG_TABLES.cutOptions.adminLimit,
    fallback: () =>
      Object.values(FALLBACK_CUTS).map((c, idx) => ({ ...c, sortOrder: idx + 1 })),
    mapRow: mapCutRow,
  });
}

export function getAdminDeliveryZones(): Promise<DeliveryZone[]> {
  return fetchOrderedTable({
    table: CATALOG_TABLES.deliveryZones.table,
    select: CATALOG_TABLES.deliveryZones.adminSelect,
    orderBy: CATALOG_TABLES.deliveryZones.orderBy,
    limit: CATALOG_TABLES.deliveryZones.adminLimit,
    fallback: () => asActive(FALLBACK_ZONES),
    mapRow: mapZoneRow,
  });
}

export function getAdminDeliverySlots(): Promise<DeliverySlotOption[]> {
  return fetchOrderedTable({
    table: CATALOG_TABLES.deliverySlots.table,
    select: CATALOG_TABLES.deliverySlots.adminSelect,
    orderBy: CATALOG_TABLES.deliverySlots.orderBy,
    limit: CATALOG_TABLES.deliverySlots.adminLimit,
    fallback: () => asActive(FALLBACK_SLOTS),
    mapRow: mapSlotRow,
  });
}

export function getAdminPaymentMethods(): Promise<PaymentMethodOption[]> {
  return fetchOrderedTable({
    table: CATALOG_TABLES.paymentMethods.table,
    select: CATALOG_TABLES.paymentMethods.adminSelect,
    orderBy: CATALOG_TABLES.paymentMethods.orderBy,
    limit: CATALOG_TABLES.paymentMethods.adminLimit,
    fallback: FALLBACK_PAYMENT_METHODS,
    mapRow: mapPaymentMethodRow,
  });
}

export function insertCatchBatch(values: Tables['daily_batches']['Insert']) {
  return insertRow({ table: CATALOG_TABLES.batches.table, values, client: 'server' });
}

export function updateCatchBatchById(id: string, values: Tables['daily_batches']['Update']) {
  return updateById({ table: CATALOG_TABLES.batches.table, id, values, client: 'server' });
}

export function findCatchBatchStockById(id: string) {
  return fetchSingleRow<{ total_grams: number; remaining_grams: number }>({
    table: CATALOG_TABLES.batches.table,
    select: 'total_grams, remaining_grams',
    eq: { id },
    client: 'server',
  });
}

export function insertCategory(values: Tables['categories']['Insert']) {
  return insertRow({ table: CATALOG_TABLES.categories.table, values, client: 'server' });
}

export function updateCategoryById(id: string, values: Tables['categories']['Update']) {
  return updateById({ table: CATALOG_TABLES.categories.table, id, values, client: 'server' });
}

export function insertCutOption(values: Tables['cut_options']['Insert']) {
  return insertRow({ table: CATALOG_TABLES.cutOptions.table, values, client: 'server' });
}

export function updateCutOptionById(id: string, values: Tables['cut_options']['Update']) {
  return updateById({ table: CATALOG_TABLES.cutOptions.table, id, values, client: 'server' });
}

export function insertDeliveryZone(values: Tables['delivery_zones']['Insert']) {
  return insertRow({ table: CATALOG_TABLES.deliveryZones.table, values, client: 'server' });
}

export function updateDeliveryZoneById(id: string, values: Tables['delivery_zones']['Update']) {
  return updateById({ table: CATALOG_TABLES.deliveryZones.table, id, values, client: 'server' });
}

export function insertDeliverySlot(values: Tables['delivery_slots']['Insert']) {
  return insertRow({ table: CATALOG_TABLES.deliverySlots.table, values, client: 'server' });
}

export function updateDeliverySlotById(id: string, values: Tables['delivery_slots']['Update']) {
  return updateById({ table: CATALOG_TABLES.deliverySlots.table, id, values, client: 'server' });
}

export function findPaymentMethodSlugById(id: string) {
  return fetchSingleRow<{ slug: string }>({
    table: CATALOG_TABLES.paymentMethods.table,
    select: 'slug',
    eq: { id },
    client: 'server',
  });
}

export function insertPaymentMethod(values: Tables['payment_methods']['Insert']) {
  return insertRow({ table: CATALOG_TABLES.paymentMethods.table, values, client: 'server' });
}

export function updatePaymentMethodById(
  id: string,
  values: Tables['payment_methods']['Update']
) {
  return updateById({ table: CATALOG_TABLES.paymentMethods.table, id, values, client: 'server' });
}

export function upsertDefaultStoreSettings(values: {
  hero_badge_text: string;
  harbor_notice: string | null;
  is_store_open: boolean;
  updated_at: string;
}) {
  return upsertRow({
    table: CATALOG_TABLES.storeSettings.table,
    values: { id: CATALOG_TABLES.storeSettings.defaultId, ...values },
    client: 'server',
  });
}

export async function resolveSpeciesCategorySlug(categoryId: string): Promise<string> {
  const row = await fetchSingleRow<{ slug: string }>({
    table: CATALOG_TABLES.categories.table,
    select: 'slug',
    eq: { id: categoryId },
    client: 'server',
  });
  const slug = row?.slug ?? 'finfish';
  return slug === 'finfish' || slug === 'shellfish' || slug === 'steaks_fillets'
    ? slug
    : 'finfish';
}

export async function insertSpeciesWithCuts(
  values: Tables['species']['Insert'],
  cutOptionIds: string[]
): Promise<void> {
  const speciesId = await insertAndSelectId({
    table: CATALOG_TABLES.species.table,
    values,
    client: 'server',
    context: 'insertSpeciesWithCuts',
  });

  const cutRows = cutOptionIds.map((cutId) => ({
    species_id: speciesId,
    cut_option_id: cutId,
  }));

  await insertRow({
    table: CATALOG_TABLES.speciesCuts.table,
    values: cutRows,
    client: 'server',
    context: 'insertSpeciesWithCuts:cuts',
  });
}

export async function updateSpeciesWithCuts(
  speciesId: string,
  values: Tables['species']['Update'],
  cutOptionIds: string[]
): Promise<void> {
  await updateById({
    table: CATALOG_TABLES.species.table,
    id: speciesId,
    values,
    client: 'server',
    context: 'updateSpecies',
  });

  await deleteWhere({
    table: CATALOG_TABLES.speciesCuts.table,
    eq: { species_id: speciesId },
    client: 'server',
    context: 'updateSpeciesWithCuts:deleteCuts',
  });

  const cutRows = cutOptionIds.map((cutId) => ({
    species_id: speciesId,
    cut_option_id: cutId,
  }));

  await insertRow({
    table: CATALOG_TABLES.speciesCuts.table,
    values: cutRows,
    client: 'server',
    context: 'updateSpeciesWithCuts:insertCuts',
  });
}
