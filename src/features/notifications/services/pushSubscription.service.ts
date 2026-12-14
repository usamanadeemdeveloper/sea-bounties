import {
  findPushSubscriptionByEndpoint,
  upsertPushSubscription,
} from '@/features/notifications/repositories/pushSubscription.repository';

interface SubscribePushInput {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  userId?: string | null;
  customerPhone?: string;
  speciesId?: string;
}

export async function subscribeToPushAlerts(input: SubscribePushInput) {
  const { hasClient, existing } = await findPushSubscriptionByEndpoint(input.endpoint);
  if (!hasClient) {
    return { ok: true as const, demo: true as const };
  }

  const mergedSpeciesIds = Array.from(
    new Set([
      ...(existing?.favorite_species_ids ?? []),
      ...(input.speciesId ? [input.speciesId] : []),
    ])
  );

  await upsertPushSubscription({
    endpoint: input.endpoint,
    p256dh: input.keys.p256dh,
    auth: input.keys.auth,
    userId: input.userId ?? existing?.user_id ?? null,
    customerPhone: input.customerPhone || existing?.customer_phone || null,
    favoriteSpeciesIds: mergedSpeciesIds,
  });

  return { ok: true as const };
}
