import type { Tables } from '@/lib/supabase/database.types';
import type { AdminOrderSummary, PublicOrderPaymentSummary } from '../types/order.types';

export const RECENT_ORDERS_SELECT = `
  id, order_code, customer_name, customer_phone, delivery_address, delivery_slot,
  payment_method, payment_status, payment_proof_url, payment_ai_note,
  total_pkr, status, created_at,
  delivery_zones:delivery_zone_id (name),
  order_items (species_name, cut_label, weight_grams, line_total_pkr)
`;

export type RawOrderRow = Pick<
    Tables<'orders'>,
    | 'id' | 'order_code' | 'customer_name' | 'customer_phone' | 'delivery_address'
    | 'delivery_slot' | 'payment_method' | 'payment_status' | 'payment_proof_url'
    | 'payment_ai_note' | 'total_pkr' | 'status' | 'created_at'
> & {
    delivery_zones?: { name: string } | null;
    order_items: Pick<
        Tables<'order_items'>,
        'species_name' | 'cut_label' | 'weight_grams' | 'line_total_pkr'
    >[];
};

export const mapOrderRow = (o: RawOrderRow): AdminOrderSummary => ({
    id: o.id,
    orderCode: o.order_code,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    zoneName: o.delivery_zones?.name ?? 'Karachi',
    deliveryAddress: o.delivery_address,
    deliverySlot: o.delivery_slot,
    paymentMethod: o.payment_method,
    paymentStatus: o.payment_status,
    paymentProofUrl: o.payment_proof_url,
    paymentAiNote: o.payment_ai_note,
    totalPkr: o.total_pkr,
    status: o.status,
    createdAt: o.created_at,
    items: (o.order_items ?? []).map((i) => ({
        speciesName: i.species_name,
        cutLabel: i.cut_label,
        weightGrams: i.weight_grams,
        lineTotalPkr: i.line_total_pkr,
    })),
});

export const PUBLIC_ORDER_SELECT = `
  order_code, user_id, status, delivery_slot, payment_method, payment_status,
  payment_proof_url, payment_ai_note, subtotal_pkr, delivery_fee_pkr,
  total_pkr, created_at,
  order_items (species_name, cut_label, weight_grams, line_total_pkr)
`;

export type RawPublicOrderRow = Pick<
  Tables<'orders'>,
  | 'order_code'
  | 'user_id'
  | 'status'
  | 'delivery_slot'
  | 'payment_method'
  | 'payment_status'
  | 'payment_proof_url'
  | 'payment_ai_note'
  | 'subtotal_pkr'
  | 'delivery_fee_pkr'
  | 'total_pkr'
  | 'created_at'
> & {
  order_items?: Pick<
    Tables<'order_items'>,
    'species_name' | 'cut_label' | 'weight_grams' | 'line_total_pkr'
  >[];
};

export const mapPaymentSummaryRow = (
  o: RawPublicOrderRow
): PublicOrderPaymentSummary => ({
  orderCode: o.order_code,
  userId: o.user_id,
  status: o.status,
  deliverySlot: o.delivery_slot,
  paymentMethod: o.payment_method,
  paymentStatus: o.payment_status,
  paymentProofUrl: o.payment_proof_url,
  paymentAiNote: o.payment_ai_note,
  subtotalPkr: o.subtotal_pkr,
  deliveryFeePkr: o.delivery_fee_pkr,
  totalPkr: o.total_pkr,
  createdAt: o.created_at,
  items: (o.order_items ?? []).map((i) => ({
    speciesName: i.species_name,
    cutLabel: i.cut_label,
    weightGrams: i.weight_grams,
    lineTotalPkr: i.line_total_pkr,
  })),
});