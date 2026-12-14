import { PROACTIVE_ALERTS_SYSTEM_PROMPT } from '@/lib/ai/prompts';
import { generateAiCompletion } from '@/lib/ai/provider';
import { stripJsonCodeFences } from '@/lib/ai/utils';
import { formatWeight } from '@/lib/formatters/weight';
import { claimProactiveAlertLock } from '@/lib/security/rateLimit';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { sendNotification, setVapidDetails } from 'web-push';
import { z } from 'zod';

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
  return createSupabaseAdminClient() ?? (await createSupabaseServerClient());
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
  const batchBySpeciesId = new Map<string, (typeof batches)[number]>();
  for (const batch of batches) {
    if (!batchBySpeciesId.has(batch.species_id)) {
      batchBySpeciesId.set(batch.species_id, batch);
    }
  }

  const candidates = subs
    .filter((sub) => !cooledDownIds.has(sub.id))
    .map((sub) => {
      const pref = sub.customer_phone ? prefsByPhone.get(sub.customer_phone) : undefined;
      const favIds = [
        ...(sub.favorite_species_ids ?? []),
        ...(pref?.top_species_id ? [pref.top_species_id] : []),
      ];

      let matchedFav: (typeof batches)[number] | undefined;
      for (const favId of favIds) {
        const candidate = batchBySpeciesId.get(favId);
        if (candidate && (!matchedFav || candidate.remaining_grams < matchedFav.remaining_grams)) {
          matchedFav = candidate;
        }
      }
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
    systemPrompt: PROACTIVE_ALERTS_SYSTEM_PROMPT,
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
      const parsed = aiCopyResponseSchema.safeParse(JSON.parse(stripJsonCodeFences(aiRes.text)));
      if (parsed.success) {
        for (const item of parsed.data.alerts) {
          copyMap.set(item.subscriptionId, { title: item.title, body: item.body });
        }
      }
    } catch {
      // Deterministic fallback below
    }
  }

  const deliveryResults = await Promise.allSettled(
    candidates.map(async (item) => {
      const aiCopy = copyMap.get(item.subscription.id);
      const title =
        aiCopy?.title ??
        (item.alertType === 'low_stock'
          ? `Only ${item.remainingWeight} ${item.speciesName} left!`
          : `Fresh ${item.speciesName} landed today`);
      const body =
        aiCopy?.body ??
        `${item.customerName ? `${item.customerName.split(' ')[0]}, ` : ''}${item.speciesName} is Rs. ${item.pricePerKg}/kg at Keamari. Order before it sells out!`;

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

      return {
        subscription_id: item.subscription.id,
        batch_id: item.batchId,
        alert_type: item.alertType,
      };
    })
  );

  const logRows: Array<{
    subscription_id: string;
    batch_id: string;
    alert_type: 'low_stock' | 'morning_catch';
  }> = [];
  const expiredSubscriptionIds: string[] = [];

  deliveryResults.forEach((res, idx) => {
    if (res.status === 'fulfilled') {
      logRows.push(res.value);
      return;
    }

    const err: unknown = res.reason;
    const statusCode =
      typeof err === 'object' && err !== null && 'statusCode' in err
        ? (err as { statusCode?: number }).statusCode
        : undefined;
    const failedCandidate = candidates[idx];
    if ((statusCode === 404 || statusCode === 410) && failedCandidate) {
      expiredSubscriptionIds.push(failedCandidate.subscription.id);
    }
  });

  await Promise.all([
    logRows.length > 0
      ? supabase.from('notification_logs').insert(logRows)
      : Promise.resolve(),
    expiredSubscriptionIds.length > 0
      ? supabase
          .from('push_subscriptions')
          .update({ is_active: false })
          .in('id', expiredSubscriptionIds)
      : Promise.resolve(),
  ]);

  return { ok: true, sent: logRows.length, candidates: candidates.length };
}
