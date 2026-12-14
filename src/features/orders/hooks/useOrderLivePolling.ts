'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { OrderStatus, PaymentStatus } from '../types/order.types';
import { API_ENDPOINTS } from '@/lib/api/endpoints';

interface OrderStatusSnapshot {
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProofUrl: string | null;
  paymentAiNote: string | null;
}

interface UseOrderLivePollingOptions {
  orderCode: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  onUpdate?: (snapshot: OrderStatusSnapshot) => void;
}

export function useOrderLivePolling({
  orderCode,
  orderStatus,
  paymentStatus,
  onUpdate,
}: UseOrderLivePollingOptions) {
  const router = useRouter();
  const isTerminal = orderStatus === 'delivered' || orderStatus === 'cancelled';
  const isWaitingAi = paymentStatus === 'proof_submitted';

  useEffect(() => {
    if (isTerminal && !isWaitingAi) return;

    const intervalMs = isWaitingAi ? 4_000 : 20_000;

    const checkStatus = async () => {
      if (document.visibilityState === 'hidden') return;
      try {
        const res = await fetch(API_ENDPOINTS.orders.status(orderCode), {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = (await res.json()) as OrderStatusSnapshot;
        onUpdate?.(data);
        if (data.status !== orderStatus || data.paymentStatus !== paymentStatus) {
          router.refresh();
        }
      } catch {
        // Ignore transient polling errors
      }
    };

    const interval = setInterval(() => {
      void checkStatus();
    }, intervalMs);

    const handleVisible = () => {
      if (document.visibilityState === 'visible') {
        void checkStatus();
      }
    };

    document.addEventListener('visibilitychange', handleVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisible);
    };
  }, [orderCode, orderStatus, paymentStatus, isTerminal, isWaitingAi, onUpdate, router]);
}
