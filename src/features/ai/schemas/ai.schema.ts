import { z } from 'zod';
import {
  SUPPORT_ASSISTANT_MESSAGE_MAX_CHARS,
  SUPPORT_USER_MESSAGE_MAX_CHARS,
} from '@/features/ai/constants/supportChat';
import { ORDER_STATUSES } from '@/lib/supabase/database.types';

export const copilotMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(800),
});

export const adminCopilotRequestSchema = z.object({
  mode: z.enum(['command', 'autofill_species']),
  prompt: z.string().trim().min(2, 'Enter a short prompt or fish name.').max(400),
  messages: z.array(copilotMessageSchema).min(1).max(16).optional(),
});

const batchPlanItemSchema = z.object({
  speciesId: z.string().min(1),
  speciesName: z.string().min(1),
  harborSource: z.string().min(2),
  pricePerKgPkr: z.coerce.number().int().min(300).max(50000),
  totalGrams: z.coerce.number().int().min(500).max(500000),
});

export const adminCopilotPlanSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('open_species_modal'),
    summary: z.string(),
    name: z.string().trim().min(2).max(80),
    localName: z.string().trim().min(2).max(80),
    categoryId: z.string().min(1),
    originWaters: z.string().trim().min(2).max(120),
    tasteProfile: z.string().trim().min(2).max(120),
    description: z.string().trim().min(10).max(500),
    cutOptionIds: z.array(z.string().min(1)).min(1).max(6),
  }),
  z.object({
    action: z.literal('open_category_modal'),
    summary: z.string(),
    name: z.string().trim().min(2).max(60),
    description: z.string().trim().max(240).default(''),
  }),
  batchPlanItemSchema.extend({
    action: z.literal('open_batch_modal'),
    summary: z.string(),
  }),
  z.object({
    action: z.literal('open_restock_modal'),
    summary: z.string(),
    batchId: z.string().min(1),
    remainingGrams: z.coerce.number().int().min(0).max(500000),
    pricePerKgPkr: z.coerce.number().int().min(300).max(50000).optional(),
  }),
  z.object({
    action: z.literal('launch_batches'),
    summary: z.string(),
    batches: z.array(batchPlanItemSchema).min(1).max(6),
  }),
  z.object({
    action: z.literal('update_order_status'),
    summary: z.string(),
    orderId: z.string().min(1),
    orderCode: z.string().min(1),
    status: z.enum(ORDER_STATUSES),
  }),
  z.object({
    action: z.literal('toggle_store'),
    summary: z.string(),
    isStoreOpen: z.boolean(),
    harborNotice: z.string().optional(),
  }),
  z.object({
    action: z.literal('clarify'),
    summary: z.string(),
  }),
]);

export const speciesAutofillSuccessSchema = z.object({
  isValidSeafood: z.literal(true),
  localName: z.string().min(2),
  originWaters: z.string().min(2),
  tasteProfile: z.string().min(2),
  description: z.string().min(10),
  suggestedCategoryId: z.string().optional(),
  suggestedCutIds: z.array(z.string()).optional(),
});

export const speciesAutofillSchema = z.discriminatedUnion('isValidSeafood', [
  speciesAutofillSuccessSchema,
  z.object({
    isValidSeafood: z.literal(false),
    reason: z.string().min(4).max(200),
  }),
]);

export const supportChatRequestSchema = z.object({
  messages: z
    .array(
      z.discriminatedUnion('role', [
        z.object({
          role: z.literal('user'),
          content: z.string().trim().min(1).max(SUPPORT_USER_MESSAGE_MAX_CHARS),
        }),
        z.object({
          role: z.literal('assistant'),
          // Shorten instead of rejecting: an earlier AI reply must never block the next question.
          content: z
            .string()
            .trim()
            .min(1)
            .transform((content) => content.slice(0, SUPPORT_ASSISTANT_MESSAGE_MAX_CHARS)),
        }),
      ])
    )
    .min(1)
    .max(12),
});
