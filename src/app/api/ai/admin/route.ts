import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/supabase/auth';
import { checkAiAdminRateLimit } from '@/lib/security/rateLimit';
import { generateAiCompletion } from '@/lib/ai/provider';
import {
  getAdminCategories,
  getAllCutOptions,
  getAllSpecies,
} from '@/features/catalog/repositories/adminCatalog.repository';
import { getRecentOrders } from '@/features/orders/repositories/order.repository';
import {
  adminCopilotPlanSchema,
  adminCopilotRequestSchema,
  speciesAutofillSchema,
} from '@/features/ai/schemas/ai.schema';

export async function POST(req: Request) {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return NextResponse.json(
      { ok: false, code: 'UNAUTHORIZED', message: 'Admin session required.' },
      { status: 401 }
    );
  }

  const forwarded = req.headers.get('x-forwarded-for') ?? 'local';
  const clientIp = forwarded.split(',')[0]?.trim() || 'local';
  const allowed = await checkAiAdminRateLimit(auth.email ?? clientIp);
  if (!allowed) {
    return NextResponse.json(
      { ok: false, code: 'RATE_LIMITED', message: 'Too many AI requests. Wait a moment.' },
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

  const parsed = adminCopilotRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: 'VALIDATION_ERROR', message: 'Enter a valid prompt.' },
      { status: 400 }
    );
  }

  const { mode, prompt } = parsed.data;

  if (mode === 'autofill_species') {
    const [categories, cutOptions] = await Promise.all([
      getAdminCategories(),
      getAllCutOptions(),
    ]);

    const systemPrompt = `You are a Karachi seafood catalog specialist for Sea Bounties.
Given a fish or seafood name, return ONLY a valid JSON object matching this exact schema:
{
  "localName": "Local Karachi Urdu/Sindhi market name, e.g. Sufaid Paplet or Kala Paplet",
  "originWaters": "Origin waters, e.g. Arabian Sea (Karachi Coast)",
  "tasteProfile": "Short 4-8 word culinary taste & texture summary",
  "description": "Concise 1-2 sentence storefront & SEO description for Karachi buyers (max 220 chars)",
  "suggestedCategoryId": "Best matching category id from the list below",
  "suggestedCutIds": ["Array of 1-3 matching cut option ids from the list below"]
}
Available categories: ${JSON.stringify(categories.map((c) => ({ id: c.id, name: c.name })))}
Available cut options: ${JSON.stringify(cutOptions.map((c) => ({ id: c.id, label: c.label })))}`;

    const aiRes = await generateAiCompletion({
      systemPrompt,
      messages: [{ role: 'user', content: `Fish name: ${prompt}` }],
      jsonMode: true,
      temperature: 0.2,
      maxTokens: 450,
    });

    if (!aiRes.ok) {
      return NextResponse.json({ ok: false, code: aiRes.code, message: aiRes.message }, { status: 503 });
    }

    try {
      const json = JSON.parse(aiRes.text);
      const validated = speciesAutofillSchema.safeParse(json);
      if (!validated.success) {
        return NextResponse.json(
          { ok: false, code: 'AI_PARSE_ERROR', message: 'AI returned incomplete species data.' },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, provider: aiRes.provider, data: validated.data });
    } catch {
      return NextResponse.json(
        { ok: false, code: 'AI_PARSE_ERROR', message: 'Could not parse AI species response.' },
        { status: 502 }
      );
    }
  }

  const [speciesList, orders] = await Promise.all([getAllSpecies(), getRecentOrders()]);

  const systemPrompt = `You are the Harbor Admin Copilot for Sea Bounties (Karachi fresh fish delivery).
Understand English and Roman Urdu commands from the business owner.
Return ONLY a valid JSON object matching ONE of these 4 exact shapes:
1) Launch one or more morning batches (use launch_batches when 2+ fish are mentioned, or launch_batch for 1):
{"action":"launch_batch","summary":"Human readable confirmation","speciesId":"exact id from species list","speciesName":"exact name","harborSource":"Karachi Fish Harbour (Keamari) or mentioned harbor","pricePerKgPkr":2800,"totalGrams":25000}
OR for multiple batches:
{"action":"launch_batches","summary":"Human readable confirmation of all batches","batches":[{"speciesId":"exact id","speciesName":"exact name","harborSource":"Karachi Fish Harbour (Keamari)","pricePerKgPkr":2800,"totalGrams":25000}]}
(Note: convert kg to grams, e.g. 25kg -> 25000)
2) Update an order status:
{"action":"update_order_status","summary":"Human readable confirmation","orderId":"exact id from orders list","orderCode":"exact orderCode","status":"pending|confirmed|cleaning|out_for_delivery|delivered|cancelled"}
3) Open or pause the storefront:
{"action":"toggle_store","summary":"Human readable confirmation","isStoreOpen":true,"harborNotice":"optional notice string or empty"}
4) If info is missing or ambiguous (e.g. missing price or unknown species/order):
{"action":"clarify","summary":"Short helpful question in 1 sentence"}

Available species: ${JSON.stringify(speciesList.map((s) => ({ id: s.id, name: s.name, localName: s.localName })))}
Recent orders: ${JSON.stringify(orders.slice(0, 20).map((o) => ({ id: o.id, orderCode: o.orderCode, customerName: o.customerName, status: o.status })))}`;

  const aiRes = await generateAiCompletion({
    systemPrompt,
    messages: [{ role: 'user', content: prompt }],
    jsonMode: true,
    temperature: 0.1,
    maxTokens: 450,
  });

  if (!aiRes.ok) {
    return NextResponse.json({ ok: false, code: aiRes.code, message: aiRes.message }, { status: 503 });
  }

  try {
    const json = JSON.parse(aiRes.text);
    const validated = adminCopilotPlanSchema.safeParse(json);
    if (!validated.success) {
      return NextResponse.json(
        { ok: false, code: 'AI_PARSE_ERROR', message: 'AI returned an invalid action plan.' },
        { status: 502 }
      );
    }
    return NextResponse.json({ ok: true, provider: aiRes.provider, plan: validated.data });
  } catch {
    return NextResponse.json(
      { ok: false, code: 'AI_PARSE_ERROR', message: 'Could not parse AI action plan.' },
      { status: 502 }
    );
  }
}
