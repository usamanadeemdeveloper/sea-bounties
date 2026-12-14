import { revalidatePath, updateTag } from 'next/cache';
import { after } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { DAILY_CATCH_CACHE_TAG } from '@/lib/cache/tags';
import { notifyCustomerOrderUpdate } from '@/features/notifications/services/orderNotifications.service';
import { canViewOrder } from '@/features/orders/lib/canViewOrder';
import { ORDER_STATUS_LABELS } from '@/features/orders/lib/orderStatus';
import {
  getPublicOrderPaymentSummary,
  updateOrderStatusInDb,
} from '@/features/orders/repositories/order.repository';
import type { AdminOrderSummary } from '@/features/orders/types/order.types';

export async function getAuthorizedOrderStatus(user: User, orderCode: string) {
  const summary = await getPublicOrderPaymentSummary(orderCode);

  if (!summary || !canViewOrder(user, summary)) {
    return null;
  }

  return {
    orderCode: summary.orderCode,
    status: summary.status,
    paymentStatus: summary.paymentStatus,
    paymentProofUrl: summary.paymentProofUrl,
    paymentAiNote: summary.paymentAiNote,
  };
}

export async function updateAdminOrderStatus(data: {
  orderId: string;
  status: AdminOrderSummary['status'];
  paymentStatus?: AdminOrderSummary['paymentStatus'];
}) {
  const result = await updateOrderStatusInDb(data);
  if (result.error) {
    return { error: result.error, message: '' };
  }

  if (result.restocked || data.status === 'cancelled') {
    updateTag(DAILY_CATCH_CACHE_TAG);
    revalidatePath('/');
  }

  if (result.orderCode) {
    revalidatePath(`/orders/${result.orderCode}`);
    if (result.userId) {
      const codeForPush = result.orderCode;
      const userIdForPush = result.userId;
      const statusLabel = ORDER_STATUS_LABELS[data.status];
      after(async () => {
        await notifyCustomerOrderUpdate({
          userId: userIdForPush,
          orderCode: codeForPush,
          title: `Order ${codeForPush}: ${statusLabel}`,
          body: `Your Sea Bounties Karachi order is now ${statusLabel}. Tap to view live status.`,
        });
      });
    }
  }

  revalidatePath('/admin');

  return {
    message: result.restocked
      ? 'Order cancelled & catch weight restocked.'
      : `Order updated to ${data.status}.`,
  };
}
