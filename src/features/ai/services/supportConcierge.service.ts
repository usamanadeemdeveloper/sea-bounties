import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import {
  getActiveCatchBatches,
  getActiveDeliverySlots,
  getActiveDeliveryZones,
  getStoreSettings,
} from '@/features/catalog/repositories/catalog.repository';
import { getPublicOrderPaymentSummary } from '@/features/orders/repositories/order.repository';
import type { SupportConciergeRequest } from '@/features/ai/types/ai.types';
import { buildSupportConciergePrompt } from '@/lib/ai/prompts';
import { streamAiCompletion } from '@/lib/ai/provider';
import { AppError } from '@/lib/errors/appError';
import { formatPkr } from '@/lib/formatters/currency';
import { formatWeight } from '@/lib/formatters/weight';

async function lookupSafeOrderStatus(lastUserMessage: string): Promise<string | null> {
  const match = lastUserMessage.match(/\b(SB-[A-Z0-9]{4,10})\b/i);
  if (!match?.[1]) return null;

  const orderCode = match[1].toUpperCase();
  const user = await getCurrentUser();
  if (!user) {
    return `Order lookup for ${orderCode}: user is not signed in. Ask them to sign in at /login or check /my-orders to view their order status.`;
  }

  const order = await getPublicOrderPaymentSummary(orderCode);
  if (!order) {
    return `Order lookup for ${orderCode}: not found for this account.`;
  }

  return `Order ${order.orderCode}: status=${order.status}, slot=${order.deliverySlot}, total=${formatPkr(order.totalPkr)}.`;
}

export async function runSupportConciergeStream(
  messages: SupportConciergeRequest['messages']
) {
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
    maxTokens: 700,
  });

  if (!streamRes.ok) {
    throw new AppError(streamRes.code, streamRes.message, 503);
  }

  return streamRes;
}
