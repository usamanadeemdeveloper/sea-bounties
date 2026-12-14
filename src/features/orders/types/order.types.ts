import type { ErrorCode } from '@/lib/errors/appError';
import type { OrderStatus, PaymentStatus } from '@/lib/supabase/database.types';

export type { OrderStatus, PaymentStatus };

export type DeliverySlot = string;
export type PaymentMethod = string;

export interface OrderActionState {
  status: 'idle' | 'success' | 'error';
  code?: ErrorCode;
  message?: string;
  orderCode?: string;
  totalPkr?: number;
  fieldErrors?: Record<string, string[]>;
}

export interface AtomicOrderOutput {
  orderId: string;
  orderCode: string;
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
}

export interface AdminOrderItemSummary {
  speciesName: string;
  cutLabel: string;
  weightGrams: number;
  lineTotalPkr: number;
}

export interface AdminOrderSummary {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  zoneName: string;
  deliveryAddress: string;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentProofUrl: string | null;
  paymentAiNote: string | null;
  totalPkr: number;
  status: OrderStatus;
  createdAt: string;
  items: AdminOrderItemSummary[];
}

export interface PublicOrderPaymentSummary {
  orderCode: string;
  userId: string | null;
  status: OrderStatus;
  deliverySlot: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentProofUrl: string | null;
  paymentAiNote: string | null;
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  createdAt: string;
  items: AdminOrderItemSummary[];
}

export interface CustomerOrderDefaults {
  customerName: string;
  customerPhone: string;
  deliveryZoneId: string;
  deliveryAddress: string;
}
