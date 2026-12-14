import { unstable_cache } from 'next/cache';
import {
  buildAdminCopilotPrompt,
  buildSpeciesAutofillPrompt,
} from '@/lib/ai/prompts';
import { generateValidatedAiJson } from '@/lib/ai/provider';
import { AppError, ValidationError } from '@/lib/errors/appError';
import {
  getAdminCatchBatches,
  getAdminCategories,
  getAllCutOptions,
  getAllSpecies,
} from '@/features/catalog/repositories/adminCatalog.repository';
import { getRecentOrders } from '@/features/orders/repositories/order.repository';
import {
  adminCopilotPlanSchema,
  speciesAutofillSchema,
} from '@/features/ai/schemas/ai.schema';
import {
  sanitizeAutofillData,
  validateAdminCopilotPlan,
} from '@/features/ai/lib/validateAdminPlan';
import type { CopilotChatMessage } from '@/features/ai/types/ai.types';

const getCachedSpeciesAutofill = unstable_cache(
  async (
    normalizedPrompt: string,
    categories: Array<{ id: string; name: string }>,
    cutOptions: Array<{ id: string; label: string }>
  ) => {
    const result = await generateValidatedAiJson({
      systemPrompt: buildSpeciesAutofillPrompt({ categories, cutOptions }),
      messages: [{ role: 'user', content: `Fish name: ${normalizedPrompt}` }],
      schema: speciesAutofillSchema,
      invalidSchemaMessage: 'AI returned incomplete species data.',
      parseErrorMessage: 'Could not parse AI species response.',
      temperature: 0.2,
      maxTokens: 800,
    });

    if (!result.ok) {
      throw new AppError(result.code, result.message, result.status);
    }

    // Throwing before returning prevents unstable_cache from caching invalid/misclassified rejections for 24h.
    if (!result.data.isValidSeafood) {
      throw new ValidationError(result.data.reason);
    }

    return { provider: result.provider, data: result.data };
  },
  ['admin-species-autofill-v2'],
  { revalidate: 60 * 60 * 24 }
);

export async function runAdminSpeciesAutofill(prompt: string) {
  const [categories, cutOptions] = await Promise.all([
    getAdminCategories(),
    getAllCutOptions(),
  ]);

  const normalizedPrompt = prompt.trim().toLowerCase().replace(/\s+/g, ' ');
  const cached = await getCachedSpeciesAutofill(
    normalizedPrompt,
    categories.map((c) => ({ id: c.id, name: c.name })),
    cutOptions.map((c) => ({ id: c.id, label: c.label }))
  );

  return {
    ok: true as const,
    provider: cached.provider,
    data: sanitizeAutofillData(cached.data, categories, cutOptions),
  };
}

export async function runAdminCopilotPlan({
  prompt,
  messages,
}: {
  prompt: string;
  messages?: CopilotChatMessage[];
}) {
  const [speciesList, categories, cutOptions, batches, orders] = await Promise.all([
    getAllSpecies(),
    getAdminCategories(),
    getAllCutOptions(),
    getAdminCatchBatches(),
    getRecentOrders(),
  ]);

  const conversation =
    messages && messages.length > 0
      ? messages
      : [{ role: 'user' as const, content: prompt }];

  const result = await generateValidatedAiJson({
    systemPrompt: buildAdminCopilotPrompt({
      species: speciesList.map((s) => ({
        id: s.id,
        name: s.name,
        localName: s.localName,
      })),
      categories: categories.map((c) => ({ id: c.id, name: c.name })),
      cutOptions: cutOptions.map((c) => ({ id: c.id, label: c.label })),
      batches: batches.slice(0, 20).map((b) => ({
        batchId: b.batchId,
        speciesName: b.species.name,
        remainingGrams: b.remainingGrams,
        pricePerKgPkr: b.pricePerKgPkr,
      })),
      recentOrders: orders.slice(0, 20).map((o) => ({
        id: o.id,
        orderCode: o.orderCode,
        customerName: o.customerName,
        status: o.status,
      })),
    }),
    messages: conversation,
    schema: adminCopilotPlanSchema,
    invalidSchemaMessage: 'AI returned an invalid action plan.',
    parseErrorMessage: 'Could not parse AI action plan.',
    temperature: 0.1,
    maxTokens: 800,
  });

  if (!result.ok) {
    throw new AppError(result.code, result.message, result.status);
  }

  const plan = validateAdminCopilotPlan(result.data, {
    species: speciesList.map((s) => ({ id: s.id, name: s.name })),
    categories: categories.map((c) => ({ id: c.id, name: c.name })),
    cutOptions: cutOptions.map((c) => ({ id: c.id, label: c.label })),
    batches: batches.slice(0, 20).map((b) => ({
      batchId: b.batchId,
      speciesName: b.species.name,
    })),
    orders: orders.slice(0, 20).map((o) => ({
      id: o.id,
      orderCode: o.orderCode,
    })),
  });

  return { ok: true as const, provider: result.provider, plan };
}
