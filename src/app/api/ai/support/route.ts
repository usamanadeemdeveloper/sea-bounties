import { buildSupportConciergePrompt } from '@/lib/ai/prompts';
import { streamAiCompletion } from '@/lib/ai/provider';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { apiErrorResponse, withApiHandler } from '@/lib/api/withApiHandler';
import { createSupabasePublicClient } from '@/lib/supabase/server';
import {
  getActiveCatchBatches,
  getActiveDeliverySlots,
  getActiveDeliveryZones,
  getStoreSettings,
} from '@/features/catalog/repositories/catalog.repository';
import { formatPkr } from '@/lib/formatters/currency';
import { formatWeight } from '@/lib/formatters/weight';

async function lookupSafeOrderStatus(lastUserMessage: string): Promise<string | null> {
  const match = lastUserMessage.match(/\b(SB-[A-Z0-9]{4,10})\b/i);
  if (!match?.[1]) return null;

  const supabase = createSupabasePublicClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from('orders')
    .select('order_code, status, delivery_slot, total_pkr')
    .eq('order_code', match[1].toUpperCase())
    .maybeSingle();

  if (!data) {
    return `Order lookup for ${match[1].toUpperCase()}: not found.`;
  }

  return `Order ${data.order_code}: status=${data.status}, slot=${data.delivery_slot}, total=${formatPkr(data.total_pkr)}.`;
}

export const POST = withApiHandler(API_ROUTE_POLICIES.aiSupport, async ({ body }) => {
  const messages = body.messages;
  const lastUserMessage =
    [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';

  const [batches, zones, slots, settings, orderNote] = await Promise.all([
    getActiveCatchBatches(),
    getActiveDeliveryZones(),
    getActiveDeliverySlots(),
    getStoreSettings(),
    lookupSafeOrderStatus(lastUserMessage),
  ]);

  const inventorySummary = batches.map((b) => ({
    name: `${b.species.name} (${b.species.localName})`,
    pricePerKg: formatPkr(b.pricePerKgPkr),
    remaining: formatWeight(b.remainingGrams),
    harbor: b.harborSource,
    taste: b.species.tasteProfile,
    cuts: b.allowedCuts.map((c) =>
      c.feePerKgPkr === 0 ? `${c.label} (Free)` : `${c.label} (+${formatPkr(c.feePerKgPkr)}/kg)`
    ),
  }));

  const zoneSummary = zones.map((z) => ({
    area: z.name,
    fee: formatPkr(z.feePkr),
    freeAbove: z.freeAbovePkr ? formatPkr(z.freeAbovePkr) : 'None',
    window: z.estimatedWindow,
  }));

  const systemPrompt = buildSupportConciergePrompt({
    isStoreOpen: settings.isStoreOpen,
    harborNotice: settings.harborNotice,
    inventorySummary,
    zoneSummary,
    slotLabels: slots.map((s) => s.label),
    orderNote,
  });

  const streamRes = await streamAiCompletion({
    systemPrompt,
    messages,
    preferredProvider: 'groq',
    temperature: 0.35,
    maxTokens: 450,
  });

  if (!streamRes.ok) {
    return apiErrorResponse(streamRes.code, streamRes.message, 503);
  }

  return new Response(streamRes.stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-AI-Provider': streamRes.provider,
    },
  });
});
