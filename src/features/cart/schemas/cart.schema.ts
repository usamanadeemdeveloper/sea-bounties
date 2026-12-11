import { z } from 'zod';

export const cartItemSchema = z.object({
  batchId: z.string().min(1),
  speciesSlug: z.string().min(1),
  speciesName: z.string().min(1),
  localName: z.string().min(1),
  imageUrl: z.string().min(1),
  cutOptionId: z.string().min(1),
  cutLabel: z.string().min(1),
  weightGrams: z.number().int().min(250).max(20000),
  pricePerKgPkr: z.number().int().positive(),
  cutFeePerKgPkr: z.number().int().nonnegative(),
  maxAvailableGrams: z.number().int().positive(),
});

export const persistedCartSchema = z.array(cartItemSchema);
