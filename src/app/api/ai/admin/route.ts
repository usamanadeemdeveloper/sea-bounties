import { unstable_cache } from 'next/cache';
import { NextResponse } from 'next/server';
import {
  buildAdminCopilotPrompt,
  buildSpeciesAutofillPrompt,
} from '@/lib/ai/prompts';
import { generateValidatedAiJson } from '@/lib/ai/provider';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { apiErrorResponse, withApiHandler } from '@/lib/api/withApiHandler';
import { AppError } from '@/lib/errors/appError';
import {
  getAdminCategories,
  getAllCutOptions,
  getAllSpecies,
} from '@/features/catalog/repositories/adminCatalog.repository';
import { getRecentOrders } from '@/features/orders/repositories/order.repository';
import {
  adminCopilotPlanSchema,
  speciesAutofillSchema,
} from '@/features/ai/schemas/ai.schema';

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

    return { provider: result.provider, data: result.data };
  },
  ['admin-species-autofill-v1'],
  { revalidate: 60 * 60 * 24 }
);

export const POST = withApiHandler(API_ROUTE_POLICIES.aiAdmin, async ({ body }) => {
  const { mode, prompt } = body;

  if (mode === 'autofill_species') {
    const [categories, cutOptions] = await Promise.all([
      getAdminCategories(),
      getAllCutOptions(),
    ]);

    const cached = await getCachedSpeciesAutofill(
      prompt.trim().toLowerCase(),
      categories.map((c) => ({ id: c.id, name: c.name })),
      cutOptions.map((c) => ({ id: c.id, label: c.label }))
    );

    return NextResponse.json({ ok: true, provider: cached.provider, data: cached.data });
  }

  const [speciesList, orders] = await Promise.all([getAllSpecies(), getRecentOrders()]);

  const result = await generateValidatedAiJson({
    systemPrompt: buildAdminCopilotPrompt({
      species: speciesList.map((s) => ({
        id: s.id,
        name: s.name,
        localName: s.localName,
      })),
      recentOrders: orders.slice(0, 20).map((o) => ({
        id: o.id,
        orderCode: o.orderCode,
        customerName: o.customerName,
        status: o.status,
      })),
    }),
    messages: [{ role: 'user', content: prompt }],
    schema: adminCopilotPlanSchema,
    invalidSchemaMessage: 'AI returned an invalid action plan.',
    parseErrorMessage: 'Could not parse AI action plan.',
    temperature: 0.1,
    maxTokens: 800,
  });

  if (!result.ok) {
    return apiErrorResponse(result.code, result.message, result.status);
  }

  return NextResponse.json({ ok: true, provider: result.provider, plan: result.data });
});
