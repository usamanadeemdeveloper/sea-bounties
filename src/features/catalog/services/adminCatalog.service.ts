import { after } from 'next/server';
import {
  findCatchBatchStockById,
  findPaymentMethodSlugById,
  insertCatchBatch,
  insertCategory,
  insertCutOption,
  insertDeliverySlot,
  insertDeliveryZone,
  insertPaymentMethod,
  updateCatchBatchById,
  updateCategoryById,
  updateCutOptionById,
  updateDeliverySlotById,
  updateDeliveryZoneById,
  updatePaymentMethodById,
  upsertDefaultStoreSettings,
} from '@/features/catalog/repositories/adminCatalog.repository';
import { dispatchProactiveCatchAlerts } from '@/features/notifications/services/proactiveAlerts.service';
import type { LocaleTranslationsMap } from '@/features/catalog/types/catalog.types';
import { translateCatalogEntry } from '@/lib/i18n/translateCatalogEntry';

type ManualTranslations = LocaleTranslationsMap;

export async function createAdminBatch(data: {
  speciesId: string;
  harborSource: string;
  boatName?: string;
  pricePerKgPkr: number;
  totalGrams: number;
  minOrderGrams: number;
}) {
  await insertCatchBatch({
    species_id: data.speciesId,
    harbor_source: data.harborSource,
    boat_name: data.boatName ?? null,
    price_per_kg_pkr: data.pricePerKgPkr,
    total_grams: data.totalGrams,
    remaining_grams: data.totalGrams,
    min_order_grams: data.minOrderGrams,
    is_active: true,
  });

  after(async () => {
    await dispatchProactiveCatchAlerts({
      trigger: 'new_batch',
      speciesId: data.speciesId,
    });
  });

  return { message: 'New morning batch launched on storefront.' };
}

export async function updateAdminBatch(data: {
  batchId: string;
  pricePerKgPkr: number;
  remainingGrams: number;
  isActive: boolean;
}) {
  const stock = await findCatchBatchStockById(data.batchId);
  // The database keeps remaining <= landed, so a restock above the landed weight raises both.
  const restockedTotalGrams =
    stock && data.remainingGrams > stock.total_grams
      ? stock.total_grams + (data.remainingGrams - stock.remaining_grams)
      : undefined;

  await updateCatchBatchById(data.batchId, {
    price_per_kg_pkr: data.pricePerKgPkr,
    remaining_grams: data.remainingGrams,
    ...(restockedTotalGrams !== undefined && { total_grams: restockedTotalGrams }),
    is_active: data.isActive,
  });

  return { message: 'Morning catch updated and storefront cache refreshed.' };
}

export async function createAdminCategory(
  data: { name: string; slug: string; description?: string; sortOrder: number },
  manualTranslations: ManualTranslations
) {
  const translations = await translateCatalogEntry({
    entityType: 'seafood category',
    fields: { name: data.name, description: data.description },
    manualTranslations,
  });

  await insertCategory({
    name: data.name,
    slug: data.slug,
    description: data.description ?? '',
    sort_order: data.sortOrder,
    is_active: true,
    translations,
  });

  return { message: `Category "${data.name}" added.` };
}

export async function updateAdminCategory(
  data: { categoryId: string; name: string; description?: string; isActive: boolean },
  manualTranslations: ManualTranslations
) {
  const translations = await translateCatalogEntry({
    entityType: 'seafood category',
    fields: { name: data.name, description: data.description },
    manualTranslations,
  });

  await updateCategoryById(data.categoryId, {
    name: data.name,
    description: data.description ?? '',
    is_active: data.isActive,
    translations,
  });

  return { message: `Saved "${data.name}".` };
}

export async function createAdminCutOption(
  data: {
    label: string;
    slug: string;
    description: string;
    feePerKgPkr: number;
    sortOrder: number;
  },
  manualTranslations: ManualTranslations
) {
  const translations = await translateCatalogEntry({
    entityType: 'fish cut style',
    fields: { label: data.label, description: data.description },
    manualTranslations,
  });

  await insertCutOption({
    label: data.label,
    slug: data.slug,
    description: data.description,
    fee_per_kg_pkr: data.feePerKgPkr,
    sort_order: data.sortOrder,
    translations,
  });

  return { message: `Cut style "${data.label}" added.` };
}

export async function updateAdminCutOption(
  data: { cutId: string; label: string; description: string; feePerKgPkr: number },
  manualTranslations: ManualTranslations
) {
  const translations = await translateCatalogEntry({
    entityType: 'fish cut style',
    fields: { label: data.label, description: data.description },
    manualTranslations,
  });

  await updateCutOptionById(data.cutId, {
    label: data.label,
    description: data.description,
    fee_per_kg_pkr: data.feePerKgPkr,
    translations,
  });

  return { message: `Saved "${data.label}".` };
}

export async function createAdminDeliveryZone(
  data: {
    name: string;
    slug: string;
    feePkr: number;
    freeAbovePkr: number | null;
    estimatedWindow: string;
  },
  manualTranslations: ManualTranslations
) {
  const translations = await translateCatalogEntry({
    entityType: 'Karachi delivery zone',
    fields: { name: data.name, estimatedWindow: data.estimatedWindow },
    manualTranslations,
  });

  await insertDeliveryZone({
    name: data.name,
    slug: data.slug,
    fee_pkr: data.feePkr,
    free_above_pkr: data.freeAbovePkr,
    estimated_window: data.estimatedWindow,
    is_active: true,
    translations,
  });

  return { message: `Delivery zone "${data.name}" added.` };
}

export async function updateAdminDeliveryZone(
  data: {
    zoneId: string;
    name: string;
    feePkr: number;
    freeAbovePkr: number | null;
    estimatedWindow: string;
    isActive: boolean;
  },
  manualTranslations: ManualTranslations
) {
  const translations = await translateCatalogEntry({
    entityType: 'Karachi delivery zone',
    fields: { name: data.name, estimatedWindow: data.estimatedWindow },
    manualTranslations,
  });

  await updateDeliveryZoneById(data.zoneId, {
    name: data.name,
    fee_pkr: data.feePkr,
    free_above_pkr: data.freeAbovePkr,
    estimated_window: data.estimatedWindow,
    is_active: data.isActive,
    translations,
  });

  return { message: `Saved "${data.name}".` };
}

export async function createAdminDeliverySlot(
  data: { label: string; slug: string; sortOrder: number },
  manualTranslations: ManualTranslations
) {
  const translations = await translateCatalogEntry({
    entityType: 'delivery time slot',
    fields: { label: data.label },
    manualTranslations,
  });

  await insertDeliverySlot({
    label: data.label,
    slug: data.slug,
    sort_order: data.sortOrder,
    is_active: true,
    translations,
  });

  return { message: `Delivery slot "${data.label}" added.` };
}

export async function updateAdminDeliverySlot(
  data: { slotId: string; label: string; isActive: boolean },
  manualTranslations: ManualTranslations
) {
  const translations = await translateCatalogEntry({
    entityType: 'delivery time slot',
    fields: { label: data.label },
    manualTranslations,
  });

  await updateDeliverySlotById(data.slotId, {
    label: data.label,
    is_active: data.isActive,
    translations,
  });

  return { message: `Saved "${data.label}".` };
}

export async function createAdminPaymentMethod(
  data: {
    label: string;
    slug: string;
    description?: string;
    requiresProof: boolean;
    accountTitle?: string;
    accountNumber?: string;
    instructions?: string;
    sortOrder: number;
  },
  manualTranslations: ManualTranslations
) {
  const translations = await translateCatalogEntry({
    entityType: 'checkout payment method',
    fields: {
      label: data.label,
      description: data.description,
      instructions: data.instructions,
    },
    manualTranslations,
  });

  await insertPaymentMethod({
    label: data.label,
    slug: data.slug,
    description: data.description ?? '',
    requires_proof: data.requiresProof,
    account_title: data.accountTitle ?? null,
    account_number: data.accountNumber ?? null,
    instructions: data.instructions ?? null,
    sort_order: data.sortOrder,
    is_active: true,
    translations,
  });

  return { message: `Payment method "${data.label}" added.` };
}

export async function updateAdminPaymentMethod(
  data: {
    methodId: string;
    label: string;
    description?: string;
    requiresProof: boolean;
    accountTitle?: string;
    accountNumber?: string;
    instructions?: string;
    isActive: boolean;
  },
  manualTranslations: ManualTranslations
) {
  const existing = await findPaymentMethodSlugById(data.methodId);
  const requiresProof = existing?.slug === 'cod' ? false : data.requiresProof;

  const translations = await translateCatalogEntry({
    entityType: 'checkout payment method',
    fields: {
      label: data.label,
      description: data.description,
      instructions: data.instructions,
    },
    manualTranslations,
  });

  await updatePaymentMethodById(data.methodId, {
    label: data.label,
    description: data.description ?? '',
    requires_proof: requiresProof,
    account_title: requiresProof ? (data.accountTitle ?? null) : null,
    account_number: requiresProof ? (data.accountNumber ?? null) : null,
    instructions: requiresProof ? (data.instructions ?? null) : null,
    is_active: data.isActive,
    translations,
  });

  return { message: `Saved "${data.label}".` };
}

export async function updateAdminStoreSettings(data: {
  heroBadgeText: string;
  harborNotice?: string;
  isStoreOpen: boolean;
}) {
  await upsertDefaultStoreSettings({
    hero_badge_text: data.heroBadgeText,
    harbor_notice: data.harborNotice ?? null,
    is_store_open: data.isStoreOpen,
    updated_at: new Date().toISOString(),
  });

  return { message: 'Storefront harbor settings updated.' };
}
