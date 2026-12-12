import { NextResponse } from 'next/server';
import {
  buildAdminCopilotPrompt,
  buildSpeciesAutofillPrompt,
} from '@/lib/ai/prompts';
import { generateValidatedAiJson } from '@/lib/ai/provider';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { apiErrorResponse, withApiHandler } from '@/lib/api/withApiHandler';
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

export const POST = withApiHandler(API_ROUTE_POLICIES.aiAdmin, async ({ body }) => {
  const { mode, prompt } = body;

  if (mode === 'autofill_species') {
    const [categories, cutOptions] = await Promise.all([
      getAdminCategories(),
      getAllCutOptions(),
    ]);

    const result = await generateValidatedAiJson({
      systemPrompt: buildSpeciesAutofillPrompt({
        categories: categories.map((c) => ({ id: c.id, name: c.name })),
        cutOptions: cutOptions.map((c) => ({ id: c.id, label: c.label })),
      }),
      messages: [{ role: 'user', content: `Fish name: ${prompt}` }],
      schema: speciesAutofillSchema,
      invalidSchemaMessage: 'AI returned incomplete species data.',
      parseErrorMessage: 'Could not parse AI species response.',
      preferredProvider: 'groq',
      temperature: 0.2,
      maxTokens: 800,
    });

    if (!result.ok) {
      return apiErrorResponse(result.code, result.message, result.status);
    }

    return NextResponse.json({ ok: true, provider: result.provider, data: result.data });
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
