import type { ErrorCode } from '@/lib/errors/appError';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '@/lib/supabase/database.types';
import { z } from 'zod';


const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const UNDERSCORE_SLUG_REGEX = /^[a-z0-9]+(?:[_-][a-z0-9]+)*$/;
const slugSchema = z.string().trim().toLowerCase().regex(SLUG_REGEX, 'Slug must use lowercase letters, numbers, and hyphens.');
const underscoreSlugSchema = z.string().trim().toLowerCase().regex(UNDERSCORE_SLUG_REGEX, 'Slug must use lowercase letters, numbers, underscores, or hyphens.');

export const adminLoginSchema = z.object({
  email: z.email('Enter a valid admin email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const adminSignupSchema = z
  .object({
    email: z.email('Enter a valid email address.'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(72, 'Password must be 72 characters or fewer.'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const createCategorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required.').max(60),
  slug: slugSchema,
  description: z.string().trim().max(200).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const createSpeciesSchema = z.object({
  name: z.string().trim().min(2, 'Fish name is required.').max(80),
  localName: z.string().trim().min(2, 'Local Karachi name is required.').max(80),
  slug: slugSchema,
  categoryId: z.string().min(1, 'Select a category.'),
  originWaters: z.string().trim().min(2).max(120),
  tasteProfile: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10, 'Add a short description for SEO.').max(500),
  imageUrl: z.string().trim().min(1),
  cutOptionIds: z.array(z.string().min(1)).min(1, 'Select at least one cut option.'),
});

export const createBatchSchema = z.object({
  speciesId: z.string().min(1, 'Select a fish species.'),
  harborSource: z.string().trim().min(2).max(120),
  boatName: z.string().trim().max(80).optional(),
  pricePerKgPkr: z.coerce.number().int().min(300).max(50000),
  totalGrams: z.coerce.number().int().min(500).max(500000),
  minOrderGrams: z.coerce.number().int().min(250).max(5000),
});

export const updateBatchSchema = z.object({
  batchId: z.string().min(1),
  pricePerKgPkr: z.coerce.number().int().min(300).max(50000),
  remainingGrams: z.coerce.number().int().min(0).max(500000),
  isActive: z.boolean(),
});

export const createZoneSchema = z.object({
  name: z.string().trim().min(2, 'Zone name is required.').max(100),
  slug: slugSchema,
  feePkr: z.coerce.number().int().min(0).max(10000),
  freeAbovePkr: z.preprocess(
    (v) => (v === null || v === '' ? null : Number(v)),
    z.number().int().min(500).max(200000).nullable()
  ),
  estimatedWindow: z.string().trim().min(2).max(80),
});

export const createCutOptionSchema = z.object({
  label: z.string().trim().min(2, 'Cut label is required.').max(80),
  slug: slugSchema,
  description: z.string().trim().min(5).max(200),
  feePerKgPkr: z.coerce.number().int().min(0).max(5000),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const updateOrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(ORDER_STATUSES),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
});

export const createDeliverySlotSchema = z.object({
  label: z.string().trim().min(3, 'Slot label is required.').max(80),
  slug: underscoreSlugSchema,
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const updateStoreSettingsSchema = z.object({
  heroBadgeText: z.string().trim().min(3).max(120),
  harborNotice: z.string().trim().max(240).optional(),
  isStoreOpen: z.boolean(),
});

export const updateCategorySchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().trim().min(2, 'Category name is required.').max(60),
  description: z.string().trim().max(200).optional(),
  isActive: z.boolean(),
});

export const updateSpeciesSchema = z.object({
  speciesId: z.string().min(1),
  name: z.string().trim().min(2, 'Fish name is required.').max(80),
  localName: z.string().trim().min(2, 'Local Karachi name is required.').max(80),
  categoryId: z.string().min(1, 'Select a category.'),
  originWaters: z.string().trim().min(2).max(120),
  tasteProfile: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10, 'Add a short description for SEO.').max(500),
  imageUrl: z.string().trim().min(1),
  cutOptionIds: z.array(z.string().min(1)).min(1, 'Select at least one cut option.'),
});

export const updateCutOptionSchema = z.object({
  cutId: z.string().min(1),
  label: z.string().trim().min(2, 'Cut label is required.').max(80),
  description: z.string().trim().min(5).max(200),
  feePerKgPkr: z.coerce.number().int().min(0).max(5000),
});

export const updateZoneSchema = z.object({
  zoneId: z.string().min(1),
  name: z.string().trim().min(2, 'Zone name is required.').max(100),
  feePkr: z.coerce.number().int().min(0).max(10000),
  freeAbovePkr: z.preprocess(
    (v) => (v === null || v === '' ? null : Number(v)),
    z.number().int().min(500).max(200000).nullable()
  ),
  estimatedWindow: z.string().trim().min(2).max(80),
  isActive: z.boolean(),
});

export const updateDeliverySlotSchema = z.object({
  slotId: z.string().min(1),
  label: z.string().trim().min(3, 'Slot label is required.').max(80),
  isActive: z.boolean(),
});

export const createPaymentMethodSchema = z.object({
  label: z.string().trim().min(2, 'Payment method name is required.').max(80),
  slug: underscoreSlugSchema,
  description: z.string().trim().max(160).optional(),
  requiresProof: z.boolean(),
  accountTitle: z.string().trim().max(100).optional(),
  accountNumber: z.string().trim().max(80).optional(),
  instructions: z.string().trim().max(240).optional(),
  sortOrder: z.coerce.number().int().min(0).max(999),
});

export const updatePaymentMethodSchema = z.object({
  methodId: z.string().min(1),
  label: z.string().trim().min(2, 'Payment method name is required.').max(80),
  description: z.string().trim().max(160).optional(),
  requiresProof: z.boolean(),
  accountTitle: z.string().trim().max(100).optional(),
  accountNumber: z.string().trim().max(80).optional(),
  instructions: z.string().trim().max(240).optional(),
  isActive: z.boolean(),
});

export const banIpSchema = z.object({
  ipAddress: z
    .string()
    .trim()
    .min(3, 'Enter a valid IPv4 or IPv6 address.')
    .max(64),
  reason: z.string().trim().min(5, 'Enter a short ban reason.').max(240),
  durationHours: z.preprocess(
    (v) => (v === null || v === '' ? null : Number(v)),
    z.number().int().min(1).max(8760).nullable()
  ),
});

export const unbanIpSchema = z.object({
  ipAddress: z.string().trim().min(3).max(64),
});

export const reviewPermanentBlockSchema = z.object({
  ipAddress: z.string().trim().min(3).max(64),
  decision: z.enum(['approve', 'dismiss']),
});

export interface AdminActionState {
  status: 'idle' | 'success' | 'error';
  code?: ErrorCode;
  message?: string;
}

export type BatchActionState = AdminActionState;
