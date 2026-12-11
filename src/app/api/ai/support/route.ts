import { NextResponse } from 'next/server';
import { checkAiSupportRateLimit } from '@/lib/security/rateLimit';
import { streamAiCompletion } from '@/lib/ai/provider';
import { createSupabasePublicClient } from '@/lib/supabase/server';
import {
  getActiveCatchBatches,
  getActiveDeliverySlots,
  getActiveDeliveryZones,
  getStoreSettings,
} from '@/features/catalog/repositories/catalog.repository';
import { supportChatRequestSchema } from '@/features/ai/schemas/ai.schema';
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

export async function POST(req: Request) {
  const forwarded = req.headers.get('x-forwarded-for') ?? 'local';
  const clientIp = forwarded.split(',')[0]?.trim() || 'local';

  const allowed = await checkAiSupportRateLimit(clientIp);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, code: 'RATE_LIMITED', message: 'Please wait a few minutes before sending more messages.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: 'VALIDATION_ERROR', message: 'Invalid JSON request.' },
      { status: 400 }
    );
  }

  const parsed = supportChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: 'VALIDATION_ERROR', message: 'Message cannot be empty.' },
      { status: 400 }
    );
  }

  const messages = parsed.data.messages;
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';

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

  const systemPrompt = `You are the Sea Bounties Karachi Catch Concierge — a helpful, warm seafood specialist.
Answer concisely in 2–4 short sentences (or compact bullets). Support English and Roman Urdu naturally.
NEVER invent fish, prices, or delivery zones not in the live data below.
Storefront status: ${settings.isStoreOpen ? 'Open for orders' : 'Currently paused for dispatch'}.
${settings.harborNotice ? `Harbor notice: ${settings.harborNotice}` : ''}
Today's Live Catch: ${JSON.stringify(inventorySummary)}
Karachi Delivery Zones: ${JSON.stringify(zoneSummary)}
Delivery Slots: ${slots.map((s) => s.label).join(', ')}
${orderNote ? `Order Lookup Result: ${orderNote}` : ''}`;

  const streamRes = await streamAiCompletion({
    systemPrompt,
    messages,
    temperature: 0.35,
    maxTokens: 450,
  });

  if (!streamRes.ok) {
    return NextResponse.json(
      { ok: false, code: streamRes.code, message: streamRes.message },
      { status: 503 }
    );
  }

  return new Response(streamRes.stream, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      'X-AI-Provider': streamRes.provider,
    },
  });
}
