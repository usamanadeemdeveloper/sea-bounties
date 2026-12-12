import { createSupabaseServerClient } from '@/lib/supabase/server';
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

export async function getAdminCatchBatches(): Promise<CatchBatchItem[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return asActive(FALLBACK_BATCHES);
  }

  const { data, error } = await supabase
    .from('daily_batches')
    .select(BATCH_SELECT)
    .order('catch_date', { ascending: false })
    .limit(50);

  if (error || !data || data.length === 0) {
    return asActive(FALLBACK_BATCHES);
  }

  const mapped = (data as unknown as RawBatchRow[])
    .map(mapBatchRow)
    .filter((item): item is CatchBatchItem => item !== null);

  return mapped.length > 0 ? mapped : asActive(FALLBACK_BATCHES);
}

export async function getAdminCategories(): Promise<CategoryInfo[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return FALLBACK_CATEGORIES;

  const { data, error } = await supabase
    .from('categories')
    .select('id, slug, name, description, sort_order, is_active, translations')
    .order('sort_order', { ascending: true })
    .limit(50);

  if (error || !data || data.length === 0) return FALLBACK_CATEGORIES;

  return data.map(mapCategoryRow);
}

export async function getAllSpecies(): Promise<SpeciesInfo[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return FALLBACK_BATCHES.map((b) => ({
      ...b.species,
      allowedCutIds: b.allowedCuts.map((c) => c.id),
    }));
  }

  const { data, error } = await supabase
    .from('species')
    .select(
      'id, slug, name, local_name, category, category_id, origin_waters, description, taste_profile, image_url, is_featured, translations, categories:category_id (slug, name), species_cuts (cut_option_id)'
    )
    .order('name', { ascending: true })
    .limit(100);

  if (error || !data || data.length === 0) {
    return FALLBACK_BATCHES.map((b) => ({
      ...b.species,
      allowedCutIds: b.allowedCuts.map((c) => c.id),
    }));
  }

  return (data as unknown as RawSpeciesRow[]).map(mapSpeciesRow);
}

export async function getAllCutOptions(): Promise<CutOption[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return Object.values(FALLBACK_CUTS).map((c, idx) => ({ ...c, sortOrder: idx + 1 }));
  }

  const { data, error } = await supabase
    .from('cut_options')
    .select('id, slug, label, description, fee_per_kg_pkr, sort_order, translations')
    .order('sort_order', { ascending: true })
    .limit(20);

  if (error || !data || data.length === 0) {
    return Object.values(FALLBACK_CUTS).map((c, idx) => ({ ...c, sortOrder: idx + 1 }));
  }

  return data.map(mapCutRow);
}

export async function getAdminDeliveryZones(): Promise<DeliveryZone[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return asActive(FALLBACK_ZONES);
  }

  const { data, error } = await supabase
    .from('delivery_zones')
    .select('id, slug, name, fee_pkr, free_above_pkr, estimated_window, is_active, translations')
    .order('fee_pkr', { ascending: true })
    .limit(30);

  if (error || !data || data.length === 0) {
    return asActive(FALLBACK_ZONES);
  }

  return data.map(mapZoneRow);
}

export async function getAdminDeliverySlots(): Promise<DeliverySlotOption[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return asActive(FALLBACK_SLOTS);
  }

  const { data, error } = await supabase
    .from('delivery_slots')
    .select('id, slug, label, sort_order, is_active, translations')
    .order('sort_order', { ascending: true })
    .limit(30);

  if (error || !data || data.length === 0) {
    return asActive(FALLBACK_SLOTS);
  }

  return data.map(mapSlotRow);
}

export async function getAdminPaymentMethods(): Promise<PaymentMethodOption[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return FALLBACK_PAYMENT_METHODS;
  }

  const { data, error } = await supabase
    .from('payment_methods')
    .select(
      'id, slug, label, description, requires_proof, account_title, account_number, instructions, sort_order, is_active, translations'
    )
    .order('sort_order', { ascending: true })
    .limit(30);

  if (error || !data || data.length === 0) {
    return FALLBACK_PAYMENT_METHODS;
  }

  return data.map(mapPaymentMethodRow);
}
