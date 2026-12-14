'use client';

import { useOrderLivePolling } from '../hooks/useOrderLivePolling';
import type { OrderStatus, PaymentStatus } from '../types/order.types';

interface OrderLiveSyncProps {
  orderCode: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
}

export function OrderLiveSync({
  orderCode,
  orderStatus,
  paymentStatus,
}: OrderLiveSyncProps) {
  useOrderLivePolling({
    orderCode,
    orderStatus,
    paymentStatus,
  });

  return null;
}
