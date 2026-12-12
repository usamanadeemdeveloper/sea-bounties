export type Translations = Record<string, Record<string, string>>;

// Values mirror the DB. Keep in sync when a migration adds a status.
export const ORDER_STATUSES = [
    'pending',
    'confirmed',
    'cleaning',
    'out_for_delivery',
    'delivered',
    'cancelled',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = [
    'unpaid',
    'proof_submitted',
    'ai_verified',
    'needs_review',
    'paid',
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type AlertType = 'low_stock' | 'morning_catch';