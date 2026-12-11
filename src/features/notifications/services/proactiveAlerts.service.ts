import { createClient } from '@supabase/supabase-js';
import { sendNotification, setVapidDetails } from 'web-push';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/database.types';
import { generateAiCompletion } from '@/lib/ai/provider';
import { formatWeight } from '@/lib/formatters/weight';
import { claimProactiveAlertLock } from '@/lib/security/rateLimit';

const LOW_STOCK_GRAMS = 5000;
const COOLDOWN_HOURS = 48;

const aiCopyResponseSchema = z.object({
  alerts: z.array(
    z.object({
      subscriptionId: z.string(),
      title: z.string().min(4).max(70),
      body: z.string().min(8).max(160),
    })
  ),
});

export interface DispatchAlertsOptions {
  trigger: 'low_stock_order' | 'new_batch' | 'manual';
  batchIds?: string[];
  speciesId?: string;
}

export interface DispatchAlertsResult {
  ok: boolean;
  sent: number;
  candidates?: number;
  reason?: string;
}

async function getPrivilegedSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && serviceKey) {
    return createClient<Database>(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return createSupabaseServerClient();
}

export async function dispatchProactiveCatchAlerts({
  trigger,
  batchIds,
  speciesId,
}: DispatchAlertsOptions): Promise<DispatchAlertsResult> {
  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY?.trim();
  const vapidSubject = process.env.VAPID_SUBJECT?.trim() || 'mailto:hello@seabounties.pk';

  if (!vapidPublic || !vapidPrivate) {
    return { ok: false, sent: 0, reason: 'VAPID keys not configured.' };
  }

  // Distributed atomic lock prevents burst AI/push calls during concurrent orders
  const lockKey =
    trigger === 'low_stock_order' && batchIds?.length
      ? `low:${[...batchIds].sort().join(',')}`
      : trigger === 'new_batch' && speciesId
        ? `new:${speciesId}`
        : `manual:${new Date().toISOString().slice(0, 13)}`;

  if (trigger !== 'manual') {
    const acquired = await claimProactiveAlertLock(lockKey);
    if (!acquired) {
      return { ok: true, sent: 0, reason: 'Alert lock already claimed by concurrent request.' };
    }
  }

  setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

  const supabase = await getPrivilegedSupabase();
  if (!supabase) {
    return { ok: true, sent: 0, reason: 'Demo mode.' };
  }

  let batchesQuery = supabase
    .from('daily_batches')
    .select('id, species_id, price_per_kg_pkr, remaining_grams, species(slug, name, local_name)')
    .eq('is_active', true)
    .gt('remaining_grams', 0)
    .order('remaining_grams', { ascending: true })
    .limit(20);

  if (trigger === 'low_stock_order' && batchIds && batchIds.length > 0) {
    batchesQuery = batchesQuery.in('id', batchIds).lte('remaining_grams', LOW_STOCK_GRAMS);
  } else if (trigger === 'new_batch' && speciesId) {
    batchesQuery = batchesQuery.eq('species_id', speciesId);
  }

  const cooldownIso = new Date(Date.now() - COOLDOWN_HOURS * 60 * 60 * 1000).toISOString();

  const [batchesRes, subsRes, logsRes, prefsRes] = await Promise.all([
    batchesQuery,
    supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth, customer_phone, favorite_species_ids')
      .eq('is_active', true)
      .limit(100),
    supabase.from('notification_logs').select('subscription_id').gte('sent_at', cooldownIso),
    supabase
      .from('customer_preferences_view')
      .select('customer_phone, customer_name, top_species_id, top_species_name, usual_cut_label')
      .limit(200),
  ]);

  const batches = batchesRes.data ?? [];
  const subs = subsRes.data ?? [];
  if (batches.length === 0 || subs.length === 0) {
    return { ok: true, sent: 0, reason: 'No matching batches or active subscribers.' };
  }

  const cooledDownIds = new Set((logsRes.data ?? []).map((l) => l.subscription_id));
  const prefsByPhone = new Map((prefsRes.data ?? []).map((p) => [p.customer_phone, p]));

  const candidates = subs
    .filter((sub) => !cooledDownIds.has(sub.id))
    .map((sub) => {
      const pref = sub.customer_phone ? prefsByPhone.get(sub.customer_phone) : undefined;
      const favIds = new Set<string>([
        ...(sub.favorite_species_ids ?? []),
        ...(pref?.top_species_id ? [pref.top_species_id] : []),
      ]);

      const matchedFav = batches.find((b) => favIds.has(b.species_id));
      const chosenBatch = matchedFav ?? (trigger === 'new_batch' ? batches[0] : undefined);
      if (!chosenBatch) return null;

      const speciesInfo = chosenBatch.species as unknown as {
        slug: string;
        name: string;
        local_name: string;
      } | null;

      return {
        subscription: sub,
        batchId: chosenBatch.id,
        alertType: (chosenBatch.remaining_grams <= LOW_STOCK_GRAMS
          ? 'low_stock'
          : 'morning_catch') as 'low_stock' | 'morning_catch',
        speciesSlug: speciesInfo?.slug ?? '',
        speciesName: speciesInfo?.name ?? 'Fresh Catch',
        remainingWeight: formatWeight(chosenBatch.remaining_grams),
        pricePerKg: chosenBatch.price_per_kg_pkr,
        customerName: pref?.customer_name ?? null,
        usualCut: pref?.usual_cut_label ?? null,
      };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null)
    .slice(0, 30);

  if (candidates.length === 0) {
    return { ok: true, sent: 0, reason: 'No eligible subscribers outside 48h cooldown.' };
  }

  const aiRes = await generateAiCompletion({
    systemPrompt: `You write short, warm Karachi seafood push notifications for Sea Bounties.
For each item, generate a crisp title (max 55 chars) and body (max 140 chars).
If customerName is present, greet them by first name. If alertType is "low_stock", mention the remaining weight urgently.
Return ONLY valid JSON: {"alerts":[{"subscriptionId":"...","title":"...","body":"..."}]}`,
    messages: [
      {
        role: 'user',
        content: JSON.stringify(
          candidates.map((c) => ({
            subscriptionId: c.subscription.id,
            customerName: c.customerName,
            alertType: c.alertType,
            speciesName: c.speciesName,
            usualCut: c.usualCut,
            remainingWeight: c.remainingWeight,
            pricePerKgPkr: c.pricePerKg,
          }))
        ),
      },
    ],
    jsonMode: true,
    temperature: 0.35,
    maxTokens: 1200,
  });

  const copyMap = new Map<string, { title: string; body: string }>();
  if (aiRes.ok) {
    try {
      const parsed = aiCopyResponseSchema.safeParse(JSON.parse(aiRes.text));
      if (parsed.success) {
        for (const item of parsed.data.alerts) {
          copyMap.set(item.subscriptionId, { title: item.title, body: item.body });
        }
      }
    } catch {
      // Deterministic fallback below
    }
  }

  let sentCount = 0;
  for (const item of candidates) {
    const aiCopy = copyMap.get(item.subscription.id);
    const title =
      aiCopy?.title ??
      (item.alertType === 'low_stock'
        ? `Only ${item.remainingWeight} ${item.speciesName} left!`
        : `Fresh ${item.speciesName} landed today`);
    const body =
      aiCopy?.body ??
      `${item.customerName ? `${item.customerName.split(' ')[0]}, ` : ''}${item.speciesName} is Rs. ${item.pricePerKg}/kg at Keamari. Order before it sells out!`;

    try {
      await sendNotification(
        {
          endpoint: item.subscription.endpoint,
          keys: {
            p256dh: item.subscription.p256dh,
            auth: item.subscription.auth,
          },
        },
        JSON.stringify({
          title,
          body,
          url: item.speciesSlug ? `/catch/${item.speciesSlug}` : '/',
        })
      );

      await supabase.from('notification_logs').insert({
        subscription_id: item.subscription.id,
        batch_id: item.batchId,
        alert_type: item.alertType,
      });
      sentCount += 1;
    } catch (err: unknown) {
      const statusCode =
        typeof err === 'object' && err !== null && 'statusCode' in err
          ? (err as { statusCode?: number }).statusCode
          : undefined;
      if (statusCode === 404 || statusCode === 410) {
        await supabase
          .from('push_subscriptions')
          .update({ is_active: false })
          .eq('id', item.subscription.id);
      }
    }
  }

  return { ok: true, sent: sentCount, candidates: candidates.length };
}
