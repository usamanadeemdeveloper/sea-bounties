import type { Translations } from '@/lib/i18n/types';
import { ORDER_STATUSES, PAYMENT_STATUSES } from '@/lib/supabase/database.types';
import type { OrderStatus, PaymentStatus } from '../types/order.types';

type BadgeVariant = 'ocean' | 'sand' | 'coral';
interface BadgeMeta { label: string; variant: BadgeVariant }

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    cleaning: 'Cleaning & Cutting',
    out_for_delivery: 'Out for Delivery',
    delivered: 'Delivered',
    cancelled: 'Cancelled',
};

const ORDER_STATUS_VARIANTS: Record<OrderStatus, BadgeVariant> = {
    pending: 'sand',
    confirmed: 'ocean',
    cleaning: 'ocean',
    out_for_delivery: 'ocean',
    delivered: 'ocean',
    cancelled: 'coral',
};

const PAYMENT_BADGES: Record<PaymentStatus, BadgeMeta> = {
    unpaid: { label: 'Unpaid', variant: 'sand' },
    proof_submitted: { label: 'Proof Sent', variant: 'sand' },
    ai_verified: { label: 'AI Verified', variant: 'ocean' },
    needs_review: { label: 'Needs Review', variant: 'coral' },
    paid: { label: 'Paid', variant: 'ocean' },
};

const PAYMENT_OPTION_LABELS: Record<PaymentStatus, string> = {
    unpaid: 'Unpaid',
    proof_submitted: 'Proof Submitted',
    ai_verified: 'AI Pre-Verified',
    needs_review: 'Needs Review',
    paid: 'Paid (Confirmed)',
};

export const ORDER_STATUS_OPTIONS = ORDER_STATUSES.map((value) => ({
    value,
    label: ORDER_STATUS_LABELS[value],
}));

export const PAYMENT_STATUS_OPTIONS = PAYMENT_STATUSES.map((value) => ({
    value,
    label: PAYMENT_OPTION_LABELS[value],
}));

export const getOrderStatusBadge = (status: OrderStatus): BadgeMeta => ({
    label: ORDER_STATUS_LABELS[status],
    variant: ORDER_STATUS_VARIANTS[status],
});

export const getPaymentStatusBadge = (status: PaymentStatus): BadgeMeta => PAYMENT_BADGES[status];

export function getLocalizedOrderStatusBadge(
  status: OrderStatus,
  t: Translations
): BadgeMeta {
  const labels: Record<OrderStatus, string> = {
    pending: t.orderConfirmation.statusStepPending,
    confirmed: t.orderConfirmation.statusStepConfirmed,
    cleaning: t.orderConfirmation.statusStepCleaning,
    out_for_delivery: t.orderConfirmation.statusStepDispatched,
    delivered: t.orderConfirmation.statusStepDelivered,
    cancelled: t.orderConfirmation.statusStepCancelled,
  };
  return {
    label: labels[status] ?? ORDER_STATUS_LABELS[status],
    variant: ORDER_STATUS_VARIANTS[status],
  };
}

export function getLocalizedPaymentStatusBadge(
  status: PaymentStatus,
  t: Translations
): BadgeMeta {
  const labels: Record<PaymentStatus, string> = {
    unpaid: t.orderConfirmation.statusUnpaid,
    proof_submitted: t.orderConfirmation.statusProofSubmitted,
    ai_verified: t.orderConfirmation.statusAiVerified,
    needs_review: t.orderConfirmation.statusNeedsReview,
    paid: t.orderConfirmation.statusPaid,
  };
  return {
    label: labels[status] ?? PAYMENT_BADGES[status].label,
    variant: PAYMENT_BADGES[status].variant,
  };
}