import type { User } from '@supabase/supabase-js';
import type { CustomerOrderDefaults } from '../types/order.types';

type SavedDefaults = CustomerOrderDefaults | null;

export interface CheckoutDefaults {
  customerName: string;
  customerPhone: string;
  deliveryZoneId: string;
  deliveryAddress: string;
}

export function buildCheckoutDefaults(
  user: User,
  saved: SavedDefaults,
  authPhone: string | null | undefined
): CheckoutDefaults {
  const googleName =
    typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '';

  return {
    customerName: saved?.customerName || googleName,
    customerPhone: saved?.customerPhone || authPhone || '',
    deliveryZoneId: saved?.deliveryZoneId ?? '',
    deliveryAddress: saved?.deliveryAddress ?? '',
  };
}
