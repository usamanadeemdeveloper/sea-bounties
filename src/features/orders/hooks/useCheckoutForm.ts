'use client';

import { useActionState, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/ToastContext';
import type { DeliveryZone } from '@/features/catalog/types/catalog.types';
import { useCart } from '@/features/cart/hooks/useCart';
import { computeDeliveryFeePkr } from '@/features/cart/services/cart.service';
import { createOrderAction } from '../actions/createOrder.action';
import type { OrderActionState } from '../types/order.types';

const INITIAL_STATE: OrderActionState = { status: 'idle' };

export function useCheckoutForm(zones: DeliveryZone[], initialZoneId?: string) {
  const router = useRouter();
  const { items, subtotalPkr, clearCart } = useCart();
  const { showToast } = useToast();

  const [state, formAction, isPending] = useActionState(createOrderAction, INITIAL_STATE);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const [selectedZoneId, setSelectedZoneId] = useState<string>(() => {
    if (initialZoneId && zones.some((z) => z.id === initialZoneId)) {
      return initialZoneId;
    }
    return zones[0]?.id ?? '';
  });

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) ?? null,
    [zones, selectedZoneId]
  );

  const deliveryFeePkr = useMemo(
    () => computeDeliveryFeePkr(subtotalPkr, selectedZone),
    [subtotalPkr, selectedZone]
  );

  const totalPkr = subtotalPkr + deliveryFeePkr;

  const serializedItems = useMemo(
    () =>
      JSON.stringify(
        items.map((item) => ({
          batchId: item.batchId,
          cutOptionId: item.cutOptionId,
          weightGrams: item.weightGrams,
        }))
      ),
    [items]
  );

  useEffect(() => {
    if (state.status === 'success' && state.orderCode) {
      clearCart();
      router.push(`/orders/${state.orderCode}`);
    }
  }, [state.status, state.orderCode, clearCart, router]);

  useEffect(() => {
    if (state.status === 'error' && state.code === 'RATE_LIMITED' && state.message) {
      showToast(state.message, 'warning');
    }
  }, [state, showToast]);

  return {
    items,
    subtotalPkr,
    deliveryFeePkr,
    totalPkr,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    idempotencyKey,
    serializedItems,
    state,
    formAction,
    isPending,
  };
}
