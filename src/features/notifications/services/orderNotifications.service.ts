import { sendNotification, setVapidDetails } from 'web-push';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

interface OrderPushPayload {
  userId: string | null | undefined;
  orderCode: string;
  title: string;
  body: string;
}

export async function notifyCustomerOrderUpdate({
  userId,
  orderCode,
  title,
  body,
}: OrderPushPayload): Promise<void> {
  if (!userId) return;

  const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const vapidPrivate = process.env.VAPID_PRIVATE_KEY?.trim();
  const vapidSubject = process.env.VAPID_SUBJECT?.trim() || 'mailto:hello@seabounties.pk';

  if (!vapidPublic || !vapidPrivate) return;

  const supabase = createSupabaseAdminClient();
  if (!supabase) return;

  const { data: subs } = await supabase
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .eq('user_id', userId)
    .eq('is_active', true)
    .limit(10);

  if (!subs || subs.length === 0) return;

  setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

  const results = await Promise.allSettled(
    subs.map((sub) =>
      sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        },
        JSON.stringify({
          title,
          body,
          url: `/orders/${orderCode}`,
        })
      )
    )
  );

  const expiredIds: string[] = [];
  results.forEach((res, idx) => {
    if (res.status !== 'rejected') return;
    const err: unknown = res.reason;
    const statusCode =
      typeof err === 'object' && err !== null && 'statusCode' in err
        ? (err as { statusCode?: number }).statusCode
        : undefined;
    if ((statusCode === 404 || statusCode === 410) && subs[idx]) {
      expiredIds.push(subs[idx].id);
    }
  });

  if (expiredIds.length > 0) {
    await supabase
      .from('push_subscriptions')
      .update({ is_active: false })
      .in('id', expiredIds);
  }
}
