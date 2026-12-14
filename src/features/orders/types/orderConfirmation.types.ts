import type { localizePaymentMethod } from '@/lib/i18n/catalogContent';
import type { PublicOrderPaymentSummary } from './order.types';

export type OrderSummary = PublicOrderPaymentSummary;
export type LocalizedPaymentMethod = ReturnType<typeof localizePaymentMethod>;
