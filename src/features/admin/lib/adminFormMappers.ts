import type { z } from 'zod';
import { toSlug } from '@/lib/formatters/slug';
import {
  banIpSchema,
  reviewPermanentBlockSchema,
  createBatchSchema,
  createCategorySchema,
  createCutOptionSchema,
  createDeliverySlotSchema,
  createPaymentMethodSchema,
  createSpeciesSchema,
  createZoneSchema,
  unbanIpSchema,
  updateBatchSchema,
  updateCategorySchema,
  updateCutOptionSchema,
  updateDeliverySlotSchema,
  updateOrderStatusSchema,
  updatePaymentMethodSchema,
  updateSpeciesSchema,
  updateStoreSettingsSchema,
  updateZoneSchema,
} from '../schemas/admin.schema';

export type ParsedFormResult<T> =
  | { success: true; data: T }
  | { success: false; errorMessage: string };

export function parseWithSchema<T>(
  schema: z.ZodType<T>,
  raw: unknown,
  errorMessage: string
): ParsedFormResult<T> {
  const parsed = schema.safeParse(raw);
  return parsed.success
    ? { success: true, data: parsed.data }
    : { success: false, errorMessage };
}

export function parseCreateBatchForm(formData: FormData) {
  return parseWithSchema(
    createBatchSchema,
    {
      speciesId: String(formData.get('speciesId') ?? ''),
      harborSource: String(formData.get('harborSource') ?? 'Karachi Fish Harbour (Keamari)'),
      boatName: String(formData.get('boatName') ?? '') || undefined,
      pricePerKgPkr: formData.get('pricePerKgPkr'),
      totalGrams: formData.get('totalGrams'),
      minOrderGrams: formData.get('minOrderGrams') ?? 500,
    },
    'Check species, price, and total grams.'
  );
}

export function parseUpdateBatchForm(formData: FormData) {
  return parseWithSchema(
    updateBatchSchema,
    {
      batchId: String(formData.get('batchId') ?? ''),
      pricePerKgPkr: formData.get('pricePerKgPkr'),
      remainingGrams: formData.get('remainingGrams'),
      isActive: formData.get('isActive') === 'on',
    },
    'Invalid price or stock values.'
  );
}

export function parseCreateCategoryForm(formData: FormData) {
  const name = String(formData.get('name') ?? '');
  const rawSlug = String(formData.get('slug') ?? '').trim();
  return parseWithSchema(
    createCategorySchema,
    {
      name,
      description: String(formData.get('description') ?? ''),
      slug: rawSlug || toSlug(name),
      sortOrder: formData.get('sortOrder') ?? 0,
    },
    'Enter a valid category name.'
  );
}

export function parseUpdateCategoryForm(formData: FormData) {
  return parseWithSchema(
    updateCategorySchema,
    {
      name: String(formData.get('name') ?? ''),
      description: String(formData.get('description') ?? ''),
      categoryId: String(formData.get('categoryId') ?? ''),
      isActive: formData.get('isActive') === 'on',
    },
    'Enter a valid category name.'
  );
}

export function parseCreateCutForm(formData: FormData) {
  const label = String(formData.get('label') ?? '');
  const rawSlug = String(formData.get('slug') ?? '').trim();
  return parseWithSchema(
    createCutOptionSchema,
    {
      label,
      description: String(formData.get('description') ?? ''),
      feePerKgPkr: formData.get('feePerKgPkr') ?? 0,
      slug: rawSlug || toSlug(label),
      sortOrder: formData.get('sortOrder') ?? 0,
    },
    'Check cut label, description, and fee.'
  );
}

export function parseUpdateCutForm(formData: FormData) {
  return parseWithSchema(
    updateCutOptionSchema,
    {
      label: String(formData.get('label') ?? ''),
      description: String(formData.get('description') ?? ''),
      feePerKgPkr: formData.get('feePerKgPkr') ?? 0,
      cutId: String(formData.get('cutId') ?? ''),
    },
    'Check cut label, description, and fee.'
  );
}

export function parseUpdateOrderStatusForm(formData: FormData) {
  const rawPaymentStatus = String(formData.get('paymentStatus') ?? '').trim();
  return parseWithSchema(
    updateOrderStatusSchema,
    {
      orderId: String(formData.get('orderId') ?? ''),
      status: String(formData.get('status') ?? ''),
      paymentStatus: rawPaymentStatus || undefined,
    },
    'Invalid order status.'
  );
}

export function parseCreatePaymentMethodForm(formData: FormData) {
  const label = String(formData.get('label') ?? '');
  const rawSlug = String(formData.get('slug') ?? '').trim();
  return parseWithSchema(
    createPaymentMethodSchema,
    {
      label,
      slug: rawSlug || toSlug(label, '_'),
      description: String(formData.get('description') ?? '') || undefined,
      requiresProof: formData.get('requiresProof') === 'on',
      accountTitle: String(formData.get('accountTitle') ?? '') || undefined,
      accountNumber: String(formData.get('accountNumber') ?? '') || undefined,
      instructions: String(formData.get('instructions') ?? '') || undefined,
      sortOrder: formData.get('sortOrder') ?? 0,
    },
    'Enter a valid payment method name and details.'
  );
}

export function parseUpdatePaymentMethodForm(formData: FormData) {
  return parseWithSchema(
    updatePaymentMethodSchema,
    {
      methodId: String(formData.get('methodId') ?? ''),
      label: String(formData.get('label') ?? ''),
      description: String(formData.get('description') ?? '') || undefined,
      requiresProof: formData.get('requiresProof') === 'on',
      accountTitle: String(formData.get('accountTitle') ?? '') || undefined,
      accountNumber: String(formData.get('accountNumber') ?? '') || undefined,
      instructions: String(formData.get('instructions') ?? '') || undefined,
      isActive: formData.get('isActive') === 'on',
    },
    'Enter a valid payment method name and details.'
  );
}

export function parseBanIpForm(formData: FormData) {
  const rawHours = formData.get('durationHours');
  return parseWithSchema(
    banIpSchema,
    {
      ipAddress: String(formData.get('ipAddress') ?? ''),
      reason: String(formData.get('reason') ?? ''),
      durationHours: rawHours === null || rawHours === '' ? null : rawHours,
    },
    'Enter a valid IP address and ban reason.'
  );
}

export function parseReviewPermanentBlockForm(formData: FormData) {
  return parseWithSchema(
    reviewPermanentBlockSchema,
    {
      ipAddress: String(formData.get('ipAddress') ?? ''),
      decision: String(formData.get('decision') ?? ''),
    },
    'Valid IP address and decision are required.'
  );
}

export function parseUnbanIpForm(formData: FormData) {
  return parseWithSchema(
    unbanIpSchema,
    { ipAddress: String(formData.get('ipAddress') ?? '') },
    'Valid IP address is required.'
  );
}

export function parseCreateDeliverySlotForm(formData: FormData) {
  const label = String(formData.get('label') ?? '');
  const rawSlug = String(formData.get('slug') ?? '').trim();
  return parseWithSchema(
    createDeliverySlotSchema,
    {
      label,
      slug: rawSlug || toSlug(label, '_'),
      sortOrder: formData.get('sortOrder') ?? 0,
    },
    'Enter a valid delivery slot label.'
  );
}

export function parseUpdateDeliverySlotForm(formData: FormData) {
  return parseWithSchema(
    updateDeliverySlotSchema,
    {
      slotId: String(formData.get('slotId') ?? ''),
      label: String(formData.get('label') ?? ''),
      isActive: formData.get('isActive') === 'on',
    },
    'Enter a valid delivery slot label.'
  );
}

export function parseUpdateStoreSettingsForm(formData: FormData) {
  return parseWithSchema(
    updateStoreSettingsSchema,
    {
      heroBadgeText: String(formData.get('heroBadgeText') ?? ''),
      harborNotice: String(formData.get('harborNotice') ?? '') || undefined,
      isStoreOpen: formData.get('isStoreOpen') === 'on',
    },
    'Check hero badge text and notice length.'
  );
}

function extractSpeciesFields(formData: FormData) {
  return {
    name: String(formData.get('name') ?? ''),
    localName: String(formData.get('localName') ?? ''),
    categoryId: String(formData.get('categoryId') ?? ''),
    originWaters: String(formData.get('originWaters') ?? 'Arabian Sea (Karachi Coast)'),
    tasteProfile: String(formData.get('tasteProfile') ?? ''),
    description: String(formData.get('description') ?? ''),
    imageUrl: String(formData.get('imageUrl') ?? '/images/catch-placeholder.svg'),
    cutOptionIds: formData.getAll('cutOptionIds').map(String).filter(Boolean),
  };
}

export function parseCreateSpeciesForm(formData: FormData) {
  const fields = extractSpeciesFields(formData);
  const rawSlug = String(formData.get('slug') ?? '').trim();
  return parseWithSchema(
    createSpeciesSchema,
    { ...fields, slug: rawSlug || toSlug(fields.name) },
    'Fill all species fields and pick at least one cut option.'
  );
}

export function parseUpdateSpeciesForm(formData: FormData) {
  return parseWithSchema(
    updateSpeciesSchema,
    {
      ...extractSpeciesFields(formData),
      speciesId: String(formData.get('speciesId') ?? ''),
    },
    'Fill all species fields and keep at least one cut option selected.'
  );
}

function extractZoneFields(formData: FormData) {
  const rawFreeAbove = String(formData.get('freeAbovePkr') ?? '').trim();
  return {
    name: String(formData.get('name') ?? ''),
    feePkr: formData.get('feePkr'),
    freeAbovePkr: rawFreeAbove === '' ? null : rawFreeAbove,
    estimatedWindow: String(formData.get('estimatedWindow') ?? ''),
  };
}

export function parseCreateZoneForm(formData: FormData) {
  const fields = extractZoneFields(formData);
  const rawSlug = String(formData.get('slug') ?? '').trim();
  return parseWithSchema(
    createZoneSchema,
    { ...fields, slug: rawSlug || toSlug(fields.name) },
    'Check zone name, delivery fee, and window.'
  );
}

export function parseUpdateZoneForm(formData: FormData) {
  return parseWithSchema(
    updateZoneSchema,
    {
      ...extractZoneFields(formData),
      zoneId: String(formData.get('zoneId') ?? ''),
      isActive: formData.get('isActive') === 'on',
    },
    'Check zone name, fee, and delivery window.'
  );
}
