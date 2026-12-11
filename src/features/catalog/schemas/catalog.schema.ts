import { z } from 'zod';

export const fishCategorySchema = z.enum(['all', 'finfish', 'shellfish', 'steaks_fillets']);

export const catchSelectionSchema = z.object({
  batchId: z.string().min(1),
  cutOptionId: z.string().min(1),
  weightGrams: z.number().int().min(250).max(20000),
});

export type FishCategoryFilter = z.infer<typeof fishCategorySchema>;
export type CatchSelectionInput = z.infer<typeof catchSelectionSchema>;
