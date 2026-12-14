import { updateTag } from 'next/cache';
import { after } from 'next/server';
import { DAILY_CATCH_CACHE_TAG } from '@/lib/cache/tags';
import { dispatchProactiveCatchAlerts } from '@/features/notifications/services/proactiveAlerts.service';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { executeAtomicOrder } from '../repositories/order.repository';
import type { CreateOrderInput } from '../schemas/order.schema';
import type { OrderActionState } from '../types/order.types';

export async function createOrderFromCheckout(
  input: CreateOrderInput
): Promise<OrderActionState> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  if (!user) {
    return {
      status: 'error',
      code: 'UNAUTHORIZED',
      message: 'Please sign in with Google before placing your order.',
    };
  }

  const result = await executeAtomicOrder(input, user.id);
  if (result.error || !result.data) {
    return {
      status: 'error',
      code: result.code ?? 'DATABASE_ERROR',
      message: result.error ?? 'Order failed.',
    };
  }

  updateTag(DAILY_CATCH_CACHE_TAG);

  const orderedBatchIds = [...new Set(input.items.map((item) => item.batchId))];
  after(async () => {
    await dispatchProactiveCatchAlerts({
      trigger: 'low_stock_order',
      batchIds: orderedBatchIds,
    });
  });

  return {
    status: 'success',
    orderCode: result.data.orderCode,
    totalPkr: result.data.totalPkr,
    message: 'Order confirmed!',
  };
}
