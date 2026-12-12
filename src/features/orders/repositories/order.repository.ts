import { createSupabaseServerClient } from '@/lib/supabase/server';
import { toAppError, type ErrorCode } from '@/lib/errors/appError';
import type { CreateOrderInput } from '../schemas/order.schema';
import type {
  AdminOrderSummary,
  AtomicOrderOutput,
} from '../types/order.types';
import { mapOrderRow, mapPaymentSummaryRow, type RawOrderRow } from './order.mappers';

export async function executeAtomicOrder(
  input: CreateOrderInput
): Promise<{ data?: AtomicOrderOutput; error?: string; code?: ErrorCode }> {
  const supabase = await createSupabaseServerClient();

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

  const { data, error } = await supabase.rpc('create_order_atomic', {
    p_idempotency_key: input.idempotencyKey,
    p_customer_name: input.customerName,
    p_customer_phone: input.customerPhone,
    p_delivery_zone_id: input.deliveryZoneId,
    p_delivery_address: input.deliveryAddress,
    p_delivery_slot: input.deliverySlot,
    p_payment_method: input.paymentMethod,
    p_notes: input.notes ?? null,
    p_items: input.items,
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
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('orders')
    .select(
      `
      id,
      order_code,
      customer_name,
      customer_phone,
      delivery_address,
      delivery_slot,
      payment_method,
      payment_status,
      payment_proof_url,
      payment_ai_note,
      total_pkr,
      status,
      created_at,
      delivery_zones:delivery_zone_id (name),
      order_items (
        species_name,
        cut_label,
        weight_grams,
        line_total_pkr
      )
    `
    )
    .order('created_at', { ascending: false })
    .limit(50);

  if (error || !data) {
    return [];
  }

  return (data as unknown as RawOrderRow[]).map(mapOrderRow);
}

export async function getPublicOrderPaymentSummary(
  orderCode: string
): Promise<import('../types/order.types').PublicOrderPaymentSummary | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from('orders')
    .select(
      'order_code, payment_method, payment_status, payment_proof_url, payment_ai_note, total_pkr'
    )
    .eq('order_code', orderCode)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return mapPaymentSummaryRow(data);
}
