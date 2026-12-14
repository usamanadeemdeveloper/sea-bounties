import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { subscribeToPushAlerts } from '@/features/notifications/services/pushSubscription.service';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { withApiHandler } from '@/lib/api/withApiHandler';

export const POST = withApiHandler(API_ROUTE_POLICIES.pushSubscribe, async ({ body }) => {
  const user = await getCurrentUser();

  return subscribeToPushAlerts({
    endpoint: body.endpoint,
    keys: body.keys,
    userId: user?.id ?? null,
    customerPhone: body.customerPhone,
    speciesId: body.speciesId,
  });
});
