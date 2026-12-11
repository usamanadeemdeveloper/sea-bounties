import { z } from 'zod';

export const adminCopilotRequestSchema = z.object({
  mode: z.enum(['command', 'autofill_species']),
  prompt: z.string().trim().min(2, 'Enter a short prompt or fish name.').max(400),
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
    action: z.literal('launch_batch'),
    summary: z.string(),
    speciesId: z.string().min(1),
    speciesName: z.string().min(1),
    harborSource: z.string().min(2),
    pricePerKgPkr: z.coerce.number().int().min(300).max(50000),
    totalGrams: z.coerce.number().int().min(500).max(500000),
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
    status: z.enum([
      'pending',
      'confirmed',
      'cleaning',
      'out_for_delivery',
      'delivered',
      'cancelled',
    ]),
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

export type AdminCopilotPlan = z.infer<typeof adminCopilotPlanSchema>;

export const speciesAutofillSchema = z.object({
  localName: z.string().min(2),
  originWaters: z.string().min(2),
  tasteProfile: z.string().min(2),
  description: z.string().min(10),
  suggestedCategoryId: z.string().optional(),
  suggestedCutIds: z.array(z.string()).optional(),
});

export type SpeciesAutofillResult = z.infer<typeof speciesAutofillSchema>;

export const supportChatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().trim().min(1).max(600),
      })
    )
    .min(1)
    .max(12),
});
