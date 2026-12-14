import type { AdminCopilotPlan, SpeciesAutofillResult } from '../types/ai.types';

interface AdminCatalogContext {
  species: Array<{ id: string; name: string }>;
  categories: Array<{ id: string; name: string }>;
  cutOptions: Array<{ id: string; label: string }>;
  batches: Array<{ batchId: string; speciesName: string }>;
  orders: Array<{ id: string; orderCode: string }>;
}

function normalizeLabel(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function sanitizeAutofillData(
  data: SpeciesAutofillResult,
  categories: Array<{ id: string }>,
  cutOptions: Array<{ id: string }>
): SpeciesAutofillResult {
  const categoryIds = new Set(categories.map((c) => c.id));
  const cutIds = new Set(cutOptions.map((c) => c.id));

  const validCategoryId =
    data.suggestedCategoryId && categoryIds.has(data.suggestedCategoryId)
      ? data.suggestedCategoryId
      : categories[0]?.id;

  const validCutIds = (data.suggestedCutIds ?? []).filter((id) => cutIds.has(id));

  return {
    ...data,
    suggestedCategoryId: validCategoryId,
    suggestedCutIds:
      validCutIds.length > 0 ? validCutIds : cutOptions[0] ? [cutOptions[0].id] : [],
  };
}

export function validateAdminCopilotPlan(
  plan: AdminCopilotPlan,
  ctx: AdminCatalogContext
): AdminCopilotPlan {
  const speciesById = new Map(ctx.species.map((s) => [s.id, s]));
  const categoryIds = new Set(ctx.categories.map((c) => c.id));
  const cutIds = new Set(ctx.cutOptions.map((c) => c.id));
  const batchIds = new Set(ctx.batches.map((b) => b.batchId));
  const orderIds = new Set(ctx.orders.map((o) => o.id));

  if (plan.action === 'open_species_modal') {
    const existing = ctx.species.find(
      (s) => normalizeLabel(s.name) === normalizeLabel(plan.name)
    );
    if (existing) {
      return {
        action: 'clarify',
        summary: `**${existing.name}** is already in your species catalog. Would you like to launch or restock a batch for it instead?`,
      };
    }

    const validCategoryId = categoryIds.has(plan.categoryId)
      ? plan.categoryId
      : (ctx.categories[0]?.id ?? plan.categoryId);
    const validCuts = plan.cutOptionIds.filter((id) => cutIds.has(id));

    return {
      ...plan,
      categoryId: validCategoryId,
      cutOptionIds:
        validCuts.length > 0
          ? validCuts
          : ctx.cutOptions[0]
            ? [ctx.cutOptions[0].id]
            : plan.cutOptionIds,
    };
  }

  if (plan.action === 'open_category_modal') {
    const existing = ctx.categories.find(
      (c) => normalizeLabel(c.name) === normalizeLabel(plan.name)
    );
    if (existing) {
      return {
        action: 'clarify',
        summary: `Category **${existing.name}** already exists. Available categories: ${ctx.categories.map((c) => c.name).join(', ')}.`,
      };
    }
    return plan;
  }

  if (plan.action === 'open_batch_modal') {
    if (!speciesById.has(plan.speciesId)) {
      const available = ctx.species.map((s) => s.name).join(', ') || 'none';
      return {
        action: 'clarify',
        summary: `**${plan.speciesName}** is not in your species catalog yet. Choose from: ${available} — or ask me to add it as a new species first.`,
      };
    }
    return plan;
  }

  if (plan.action === 'launch_batches') {
    const invalid = plan.batches.find((b) => !speciesById.has(b.speciesId));
    if (invalid) {
      const available = ctx.species.map((s) => s.name).join(', ') || 'none';
      return {
        action: 'clarify',
        summary: `**${invalid.speciesName}** was not found in your species catalog. Available species: ${available}.`,
      };
    }
    return plan;
  }

  if (plan.action === 'open_restock_modal') {
    if (!batchIds.has(plan.batchId)) {
      const active =
        ctx.batches
          .slice(0, 6)
          .map((b) => b.speciesName)
          .join(', ') || 'none';
      return {
        action: 'clarify',
        summary: `I couldn't find a matching active batch to restock. Current batches: ${active}.`,
      };
    }
    return plan;
  }

  if (plan.action === 'update_order_status') {
    if (!orderIds.has(plan.orderId)) {
      const recent =
        ctx.orders
          .slice(0, 5)
          .map((o) => o.orderCode)
          .join(', ') || 'none';
      return {
        action: 'clarify',
        summary: `Order **${plan.orderCode}** was not found in recent orders. Recent orders: ${recent}.`,
      };
    }
    return plan;
  }

  return plan;
}
