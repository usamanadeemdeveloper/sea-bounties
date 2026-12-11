import type { DeliverySlot, PaymentMethod } from '../types/order.types';
import { formatPkr } from '@/lib/formatters/currency';

export function formatDeliverySlotLabel(slot: DeliverySlot): string {
  if (slot === 'morning_8_12') {
    return 'Morning Chilled Van (8:00 AM – 12:00 PM)';
  }
  if (slot === 'evening_4_8') {
    return 'Evening Chilled Van (4:00 PM – 8:00 PM)';
  }
  return slot.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function formatPaymentMethodLabel(method: PaymentMethod): string {
  switch (method) {
    case 'cod':
      return 'Cash on Delivery (COD)';
    case 'bank_transfer':
      return 'IBFT / Bank Transfer';
    case 'jazzcash_easypaisa':
      return 'JazzCash / Easypaisa';
    default:
      return method.replace(/[_-]/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
}

export function buildWhatsAppOrderUrl(orderCode: string, totalPkr?: number): string {
  const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '923001234567';
  const totalText = totalPkr && totalPkr > 0 ? ` (${formatPkr(totalPkr)})` : '';
  const message = encodeURIComponent(
    `Assalam-o-Alaikum Sea Bounties! Confirming my fresh catch order ${orderCode}${totalText}.`
  );
  return `https://wa.me/${phone}?text=${message}`;
}
