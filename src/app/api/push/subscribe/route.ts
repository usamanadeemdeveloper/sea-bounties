import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { apiErrorResponse, withApiHandler } from '@/lib/api/withApiHandler';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const POST = withApiHandler(API_ROUTE_POLICIES.pushSubscribe, async ({ body }) => {
  const supabase = createSupabaseAdminClient() ?? (await createSupabaseServerClient());
  if (!supabase) {
    return { ok: true, demo: true };
  }

  const { endpoint, keys, customerPhone, speciesId } = body;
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
    return apiErrorResponse('DATABASE_ERROR', 'Could not save subscription.', 500);
  }

  return { ok: true };
});
