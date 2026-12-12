import { createSupabaseServerClient } from '@/lib/supabase/server';
import type {
  CatchBatchItem,
  CategoryInfo,
  CutOption,
  DeliverySlotOption,
  DeliveryZone,
  LocaleTranslationsMap,
  PaymentMethodOption,
  SpeciesInfo,
} from '../types/catalog.types';
import {
  FALLBACK_BATCHES,
  FALLBACK_CATEGORIES,
  FALLBACK_CUTS,
  FALLBACK_PAYMENT_METHODS,
  FALLBACK_SLOTS,
  FALLBACK_ZONES,
} from './catalog.fallbacks';
import { BATCH_SELECT, mapBatchRow, type RawBatchRow } from './catalog.mappers';

export async function getAdminCatchBatches(): Promise<CatchBatchItem[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return FALLBACK_BATCHES.map((b) => ({ ...b, isActive: true }));
  }

  const { data, error } = await supabase
    .from('daily_batches')
    .select(BATCH_SELECT)
    .order('catch_date', { ascending: false })
    .limit(50);

  if (error || !data || data.length === 0) {
    return FALLBACK_BATCHES.map((b) => ({ ...b, isActive: true }));
  }

  const mapped = (data as unknown as RawBatchRow[])
    .map(mapBatchRow)
    .filter((item): item is CatchBatchItem => item !== null);

  return mapped.length > 0 ? mapped : FALLBACK_BATCHES.map((b) => ({ ...b, isActive: true }));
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

  return (data as unknown as {
    id: string;
    slug: string;
    name: string;
    local_name: string;
    category: string;
    category_id: string | null;
    origin_waters: string;
    description: string;
    taste_profile: string;
    image_url: string;
    is_featured: boolean;
    translations?: LocaleTranslationsMap | null;
    categories?: { slug: string; name: string } | null;
    species_cuts?: { cut_option_id: string }[];
  }[]).map((s) => ({
    id: s.id,
    slug: s.slug,
    name: s.name,
    localName: s.local_name,
    category: s.categories?.slug ?? s.category,
    categoryId: s.category_id ?? undefined,
    categoryName: s.categories?.name ?? s.category,
    originWaters: s.origin_waters,
    description: s.description,
    tasteProfile: s.taste_profile,
    imageUrl: s.image_url,
    isFeatured: s.is_featured,
    allowedCutIds: (s.species_cuts ?? []).map((sc) => sc.cut_option_id),
    translations: s.translations ?? undefined,
  }));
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

  return data.map((c) => ({
    id: c.id,
    slug: c.slug,
    label: c.label,
    description: c.description,
    feePerKgPkr: c.fee_per_kg_pkr,
    sortOrder: c.sort_order,
    translations: (c.translations as LocaleTranslationsMap | null) ?? undefined,
  }));
}

export async function getAdminDeliveryZones(): Promise<DeliveryZone[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return FALLBACK_ZONES.map((z) => ({ ...z, isActive: true }));
  }

  const { data, error } = await supabase
    .from('delivery_zones')
    .select('id, slug, name, fee_pkr, free_above_pkr, estimated_window, is_active, translations')
    .order('fee_pkr', { ascending: true })
    .limit(30);

  if (error || !data || data.length === 0) {
    return FALLBACK_ZONES.map((z) => ({ ...z, isActive: true }));
  }

  return data.map((z) => ({
    id: z.id,
    slug: z.slug,
    name: z.name,
    feePkr: z.fee_pkr,
    freeAbovePkr: z.free_above_pkr,
    estimatedWindow: z.estimated_window,
    isActive: z.is_active,
    translations: (z.translations as LocaleTranslationsMap | null) ?? undefined,
  }));
}

export async function getAdminDeliverySlots(): Promise<DeliverySlotOption[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return FALLBACK_SLOTS.map((s) => ({ ...s, isActive: true }));
  }

  const { data, error } = await supabase
    .from('delivery_slots')
    .select('id, slug, label, sort_order, is_active, translations')
    .order('sort_order', { ascending: true })
    .limit(30);

  if (error || !data || data.length === 0) {
    return FALLBACK_SLOTS.map((s) => ({ ...s, isActive: true }));
  }

  return data.map((s) => ({
    id: s.id,
    slug: s.slug,
    label: s.label,
    sortOrder: s.sort_order,
    isActive: s.is_active,
    translations: (s.translations as LocaleTranslationsMap | null) ?? undefined,
  }));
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
    isActive: pm.is_active,
    translations: (pm.translations as LocaleTranslationsMap | null) ?? undefined,
  }));
}
