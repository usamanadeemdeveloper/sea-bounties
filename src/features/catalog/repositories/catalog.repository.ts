import { unstable_cache } from 'next/cache';
import { createSupabasePublicClient } from '@/lib/supabase/server';
import type {
  CatchBatchItem,
  CategoryInfo,
  DeliverySlotOption,
  DeliveryZone,
  LocaleTranslationsMap,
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
import { BATCH_SELECT, mapBatchRow, type RawBatchRow } from './catalog.mappers';

export const DAILY_CATCH_CACHE_TAG = 'daily-catch';

async function fetchActiveCatchBatchesUncached(): Promise<CatchBatchItem[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return FALLBACK_BATCHES;

  const { data, error } = await supabase
    .from('daily_batches')
    .select(BATCH_SELECT)
    .eq('is_active', true)
    .gt('remaining_grams', 0)
    .order('catch_date', { ascending: false })
    .limit(24);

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

async function fetchActiveCategoriesUncached(): Promise<CategoryInfo[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return FALLBACK_CATEGORIES;

  const { data, error } = await supabase
    .from('categories')
    .select('id, slug, name, description, sort_order, is_active, translations')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .limit(30);

  if (error || !data || data.length === 0) return FALLBACK_CATEGORIES;

  return data.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    description: c.description,
    sortOrder: c.sort_order,
    isActive: c.is_active,
    translations: (c.translations as LocaleTranslationsMap | null) ?? undefined,
  }));
}

export const getActiveCategories = unstable_cache(
  fetchActiveCategoriesUncached,
  ['active-categories'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

async function fetchActiveDeliveryZonesUncached(): Promise<DeliveryZone[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return FALLBACK_ZONES;

  const { data, error } = await supabase
    .from('delivery_zones')
    .select('id, slug, name, fee_pkr, free_above_pkr, estimated_window, translations')
    .eq('is_active', true)
    .order('fee_pkr', { ascending: true })
    .limit(20);

  if (error || !data || data.length === 0) return FALLBACK_ZONES;

  return data.map((z) => ({
    id: z.id,
    slug: z.slug,
    name: z.name,
    feePkr: z.fee_pkr,
    freeAbovePkr: z.free_above_pkr,
    estimatedWindow: z.estimated_window,
    translations: (z.translations as LocaleTranslationsMap | null) ?? undefined,
  }));
}

export const getActiveDeliveryZones = unstable_cache(
  fetchActiveDeliveryZonesUncached,
  ['active-delivery-zones'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

async function fetchActiveDeliverySlotsUncached(): Promise<DeliverySlotOption[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return FALLBACK_SLOTS;

  const { data, error } = await supabase
    .from('delivery_slots')
    .select('id, slug, label, sort_order, translations')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .limit(20);

  if (error || !data || data.length === 0) return FALLBACK_SLOTS;

  return data.map((s) => ({
    id: s.id,
    slug: s.slug,
    label: s.label,
    sortOrder: s.sort_order,
    translations: (s.translations as LocaleTranslationsMap | null) ?? undefined,
  }));
}

export const getActiveDeliverySlots = unstable_cache(
  fetchActiveDeliverySlotsUncached,
  ['active-delivery-slots'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

async function fetchStoreSettingsUncached(): Promise<StoreSettings> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return FALLBACK_STORE_SETTINGS;

  const { data, error } = await supabase
    .from('store_settings')
    .select('hero_badge_text, harbor_notice, is_store_open')
    .eq('id', 'default')
    .maybeSingle();

  if (error || !data) return FALLBACK_STORE_SETTINGS;

  return {
    heroBadgeText: data.hero_badge_text,
    harborNotice: data.harbor_notice,
    isStoreOpen: data.is_store_open,
  };
}

export const getStoreSettings = unstable_cache(
  fetchStoreSettingsUncached,
  ['store-settings'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);

async function fetchActivePaymentMethodsUncached(): Promise<PaymentMethodOption[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) return FALLBACK_PAYMENT_METHODS;

  const { data, error } = await supabase
    .from('payment_methods')
    .select(
      'id, slug, label, description, requires_proof, account_title, account_number, instructions, sort_order, translations'
    )
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .limit(20);

  if (error || !data || data.length === 0) return FALLBACK_PAYMENT_METHODS;

  return data.map((pm) => ({
    id: pm.id,
    slug: pm.slug,
    label: pm.label,
    description: pm.description,
    requiresProof: pm.requires_proof,
    accountTitle: pm.account_title,
    accountNumber: pm.account_number,
    instructions: pm.instructions,
    sortOrder: pm.sort_order,
    translations: (pm.translations as LocaleTranslationsMap | null) ?? undefined,
  }));
}

export const getActivePaymentMethods = unstable_cache(
  fetchActivePaymentMethodsUncached,
  ['active-payment-methods'],
  { tags: [DAILY_CATCH_CACHE_TAG], revalidate: 60 }
);
