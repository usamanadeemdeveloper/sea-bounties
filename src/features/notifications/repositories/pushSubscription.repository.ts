import { toAppError } from '@/lib/errors/appError';
import { getSupabaseClient, upsertRow } from '@/lib/supabase/query';
import { PUSH_TABLES } from './pushSubscription.queries';

export interface PushSubscriptionRecord {
  user_id: string | null;
  customer_phone: string | null;
  favorite_species_ids: string[] | null;
}

export interface UpsertPushSubscriptionInput {
  endpoint: string;
  p256dh: string;
  auth: string;
  userId: string | null;
  customerPhone: string | null;
  favoriteSpeciesIds: string[];
}

export async function findPushSubscriptionByEndpoint(
  endpoint: string
): Promise<{ hasClient: boolean; existing: PushSubscriptionRecord | null }> {
  const supabase = await getSupabaseClient('privileged');
  if (!supabase) {
    return { hasClient: false, existing: null };
  }

  const { data, error } = await supabase
    .from(PUSH_TABLES.subscriptions.table)
    .select(PUSH_TABLES.subscriptions.findSelect)
    .eq('endpoint', endpoint)
    .maybeSingle();

  if (error) {
    throw toAppError(
      error,
      'findPushSubscriptionByEndpoint',
      'Could not look up push subscription.'
    );
  }

  return { hasClient: true, existing: data ?? null };
}

export async function upsertPushSubscription(
  input: UpsertPushSubscriptionInput
): Promise<void> {
  const supabase = await getSupabaseClient('privileged');
  if (!supabase) return;

  await upsertRow({
    table: PUSH_TABLES.subscriptions.table,
    values: {
      endpoint: input.endpoint,
      p256dh: input.p256dh,
      auth: input.auth,
      user_id: input.userId,
      customer_phone: input.customerPhone,
      favorite_species_ids: input.favoriteSpeciesIds,
      is_active: true,
      updated_at: new Date().toISOString(),
    },
    onConflict: 'endpoint',
    client: 'privileged',
    context: 'upsertPushSubscription',
  });
}
