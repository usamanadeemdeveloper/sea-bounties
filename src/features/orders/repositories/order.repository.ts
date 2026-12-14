import { toAppError, type ErrorCode } from '@/lib/errors/appError';
import {
  fetchSingleRow,
  getSupabaseClient,
  requireServerSupabase,
  updateById,
  updateWhere,
} from '@/lib/supabase/query';
import type { CreateOrderInput } from '../schemas/order.schema';
import type {
  AdminOrderSummary,
  AtomicOrderOutput,
  CustomerOrderDefaults,
  PublicOrderPaymentSummary,
} from '../types/order.types';
import {
  mapOrderRow,
  mapPaymentSummaryRow,
  PUBLIC_ORDER_SELECT,
  RECENT_ORDERS_SELECT,
  type RawOrderRow,
  type RawPublicOrderRow,
} from './order.mappers';
import { ORDER_TABLES } from './order.queries';

const ORDER_CODE_PATTERN = /^SB-[A-Z0-9]{4,12}$/;

export async function executeAtomicOrder(
  input: CreateOrderInput,
  userId: string
): Promise<{ data?: AtomicOrderOutput; error?: string; code?: ErrorCode }> {
  const supabase = await getSupabaseClient('server');

  if (!supabase) {
    const code = `SB-${input.idempotencyKey.slice(0, 6).toUpperCase()}`;
    return {
      data: {
        orderId: input.idempotencyKey,
        orderCode: code,
        subtotalPkr: 0,
        deliveryFeePkr: 0,
        totalPkr: 0,
      },
    };
  }

  const { data, error } = await supabase.rpc(ORDER_TABLES.rpc.createOrderAtomic, {
    p_idempotency_key: input.idempotencyKey,
    p_customer_name: input.customerName,
    p_customer_phone: input.customerPhone,
    p_delivery_zone_id: input.deliveryZoneId,
    p_delivery_address: input.deliveryAddress,
    p_delivery_slot: input.deliverySlot,
    p_payment_method: input.paymentMethod,
    p_notes: input.notes ?? null,
    p_items: input.items,
    p_user_id: userId,
  });

  if (error) {
    const appErr = toAppError(
      error,
      'executeAtomicOrder',
      'Could not place your order right now. Please try again.'
    );
    return { error: appErr.message, code: appErr.code };
  }

  const row = data?.[0];
  if (!row) {
    return {
      error: 'Unexpected empty response from order processor.',
      code: 'DATABASE_ERROR',
    };
  }

  return {
    data: {
      orderId: row.order_id,
      orderCode: row.order_code,
      subtotalPkr: row.subtotal_pkr,
      deliveryFeePkr: row.delivery_fee_pkr,
      totalPkr: row.total_pkr,
    },
  };
}

export async function getRecentOrders(): Promise<AdminOrderSummary[]> {
  const supabase = await getSupabaseClient('server');
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from(ORDER_TABLES.orders.table)
    .select(RECENT_ORDERS_SELECT)
    .order(ORDER_TABLES.orders.orderBy, { ascending: false })
    .limit(ORDER_TABLES.orders.recentLimit);

  if (error || !data) {
    return [];
  }

  return (data as unknown as RawOrderRow[]).map(mapOrderRow);
}

export async function getPublicOrderPaymentSummary(
  orderCode: string
): Promise<PublicOrderPaymentSummary | null> {
  const normalizedCode = orderCode.trim().toUpperCase();
  if (!ORDER_CODE_PATTERN.test(normalizedCode)) {
    return null;
  }

  const data = await fetchSingleRow<RawPublicOrderRow>({
    table: ORDER_TABLES.orders.table,
    select: PUBLIC_ORDER_SELECT,
    eq: { order_code: normalizedCode },
    client: 'server',
  });

  return data ? mapPaymentSummaryRow(data) : null;
}

export async function getOrdersByUserId(
  userId: string
): Promise<PublicOrderPaymentSummary[]> {
  const supabase = await getSupabaseClient('server');
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from(ORDER_TABLES.orders.table)
    .select(PUBLIC_ORDER_SELECT)
    .eq('user_id', userId)
    .order(ORDER_TABLES.orders.orderBy, { ascending: false })
    .limit(ORDER_TABLES.orders.userOrdersLimit);

  if (error || !data) {
    return [];
  }

  return (data as unknown as RawPublicOrderRow[]).map(mapPaymentSummaryRow);
}

export async function getLatestCustomerDefaults(
  userId: string
): Promise<CustomerOrderDefaults | null> {
  const data = await fetchSingleRow<{
    customer_name: string;
    customer_phone: string;
    delivery_zone_id: string;
    delivery_address: string;
  }>({
    table: ORDER_TABLES.orders.table,
    select: ORDER_TABLES.orders.customerDefaultsSelect,
    eq: { user_id: userId },
    orderBy: ORDER_TABLES.orders.orderBy,
    ascending: false,
    client: 'server',
  });

  if (!data) return null;

  return {
    customerName: data.customer_name,
    customerPhone: data.customer_phone,
    deliveryZoneId: data.delivery_zone_id,
    deliveryAddress: data.delivery_address,
  };
}

export function getOrderForPaymentProof(orderCode: string) {
  return fetchSingleRow<{
    id: string;
    order_code: string;
    user_id: string | null;
    total_pkr: number;
    payment_method: string;
    payment_status: string;
    status: string;
  }>({
    table: ORDER_TABLES.orders.table,
    select: ORDER_TABLES.orders.paymentProofSelect,
    eq: { order_code: orderCode },
    client: 'admin',
  });
}

export async function attachPaymentProofToOrder({
  orderId,
  publicUrl,
  paymentStatus,
  aiNote,
}: {
  orderId: string;
  publicUrl: string;
  paymentStatus: 'proof_submitted';
  aiNote: string;
}) {
  try {
    await updateById({
      table: ORDER_TABLES.orders.table,
      id: orderId,
      values: {
        payment_proof_url: publicUrl,
        payment_status: paymentStatus,
        payment_ai_note: aiNote,
      },
      context: 'attachPaymentProofToOrder',
    });
    return true;
  } catch {
    return false;
  }
}

export async function savePaymentProofVerification({
  orderId,
  publicUrl,
  paymentStatus,
  aiNote,
}: {
  orderId: string;
  publicUrl: string;
  paymentStatus: 'ai_verified' | 'needs_review';
  aiNote: string;
}) {
  await updateWhere({
    table: ORDER_TABLES.orders.table,
    values: {
      payment_status: paymentStatus,
      payment_ai_note: aiNote,
    },
    eq: {
      id: orderId,
      payment_proof_url: publicUrl,
    },
    neq: {
      payment_status: 'paid',
    },
    client: 'admin',
    context: 'savePaymentProofVerification',
  });
}

export async function updateOrderStatusInDb({
  orderId,
  status,
  paymentStatus,
}: {
  orderId: string;
  status: AdminOrderSummary['status'];
  paymentStatus?: AdminOrderSummary['paymentStatus'];
}): Promise<{ error?: string; orderCode?: string; restocked: boolean; userId?: string | null }> {
  const supabase = await requireServerSupabase();

  const { data: rpcRows, error: rpcError } = await supabase.rpc(
    ORDER_TABLES.rpc.updateOrderStatusAtomic,
    {
      p_order_id: orderId,
      p_status: status,
      p_payment_status: paymentStatus ?? null,
    }
  );

  let orderCode: string | undefined;
  let restocked = false;

  if (!rpcError && rpcRows?.[0]) {
    orderCode = rpcRows[0].order_code;
    restocked = Boolean(rpcRows[0].restocked);
  } else if (rpcError && rpcError.code !== '42883') {
    const msg = rpcError.message.includes('INSUFFICIENT_STOCK')
      ? 'Not enough remaining stock to restore this cancelled order.'
      : 'Failed to update order status.';
    return { error: msg, restocked: false };
  } else {
    const existing = await fetchSingleRow<{ status: string; order_code: string }>({
      table: ORDER_TABLES.orders.table,
      select: ORDER_TABLES.orders.statusSelect,
      eq: { id: orderId },
      client: 'server',
    });

    if (!existing) {
      return { error: 'Order not found.', restocked: false };
    }

    orderCode = existing.order_code;
    await updateById({
      table: ORDER_TABLES.orders.table,
      id: orderId,
      values: paymentStatus ? { status, payment_status: paymentStatus } : { status },
      client: 'server',
      context: 'updateOrderStatusInDb',
    });

    if (existing.status !== 'cancelled' && status === 'cancelled') {
      const { data: orderItems, error: itemsError } = await supabase
        .from(ORDER_TABLES.orderItems.table)
        .select(ORDER_TABLES.orderItems.restockSelect)
        .eq('order_id', orderId);

      if (itemsError) {
        throw toAppError(itemsError, 'updateOrderStatusInDb:fetchOrderItems');
      }

      for (const item of orderItems ?? []) {
        const batch = await fetchSingleRow<{ remaining_grams: number }>({
          table: ORDER_TABLES.dailyBatches.table,
          select: ORDER_TABLES.dailyBatches.remainingSelect,
          eq: { id: item.batch_id },
          client: 'server',
        });
        if (batch) {
          await updateById({
            table: ORDER_TABLES.dailyBatches.table,
            id: item.batch_id,
            values: { remaining_grams: batch.remaining_grams + item.weight_grams },
            client: 'server',
            context: 'restockOrderItem',
          });
        }
      }
      restocked = true;
    }
  }

  const orderRow = orderCode
    ? await fetchSingleRow<{ user_id: string | null }>({
        table: ORDER_TABLES.orders.table,
        select: ORDER_TABLES.orders.userIdSelect,
        eq: { id: orderId },
        client: 'server',
      })
    : null;

  return { orderCode, restocked, userId: orderRow?.user_id };
}
