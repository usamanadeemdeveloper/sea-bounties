import type { Database } from '@/lib/supabase/database.types';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { z } from 'zod';

const subscribeSchema = z.object({
  endpoint: z.string().url(),
  keys: z.object({
    p256dh: z.string().min(10),
    auth: z.string().min(5),
  }),
  customerPhone: z.string().trim().max(30).optional(),
  speciesId: z.string().uuid().optional(),
});

async function getPushClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY;
  if (url && secretKey) {
    return createClient<Database>(url, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return createSupabaseServerClient();
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: 'Invalid push subscription.' }, { status: 400 });
  }

  const supabase = await getPushClient();
  if (!supabase) {
    return NextResponse.json({ ok: true, demo: true });
  }

  const { endpoint, keys, customerPhone, speciesId } = parsed.data;
  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
      customer_phone: customerPhone || null,
      favorite_species_ids: speciesId ? [speciesId] : [],
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'endpoint' }
  );

  if (error) {
    return NextResponse.json({ ok: false, message: 'Could not save subscription.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
