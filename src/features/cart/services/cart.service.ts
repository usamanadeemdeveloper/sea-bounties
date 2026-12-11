import type { CartItem } from '../types/cart.types';
import type { DeliveryZone } from '@/features/catalog/types/catalog.types';
import { calculateCatchLinePricePkr } from '@/features/catalog/services/pricing.service';

export function getCartItemKey(batchId: string, cutOptionId: string): string {
  return `${batchId}::${cutOptionId}`;
}

export function upsertCartItem(items: CartItem[], incoming: CartItem): CartItem[] {
  const incomingKey = getCartItemKey(incoming.batchId, incoming.cutOptionId);
  const existingIndex = items.findIndex(
    (item) => getCartItemKey(item.batchId, item.cutOptionId) === incomingKey
  );

  if (existingIndex === -1) {
    return [...items, incoming];
  }

  return items.map((item, idx) => {
    if (idx !== existingIndex) return item;
    const nextWeight = Math.min(
      item.weightGrams + incoming.weightGrams,
      incoming.maxAvailableGrams
    );
    return { ...item, weightGrams: nextWeight };
  });
}

export function updateCartItemWeight(
  items: CartItem[],
  batchId: string,
  cutOptionId: string,
  weightGrams: number
): CartItem[] {
  if (weightGrams < 250) {
    return removeCartItem(items, batchId, cutOptionId);
  }
  const targetKey = getCartItemKey(batchId, cutOptionId);
  return items.map((item) => {
    if (getCartItemKey(item.batchId, item.cutOptionId) !== targetKey) return item;
    return {
      ...item,
      weightGrams: Math.min(weightGrams, item.maxAvailableGrams),
    };
  });
}

export function removeCartItem(
  items: CartItem[],
  batchId: string,
  cutOptionId: string
): CartItem[] {
  const targetKey = getCartItemKey(batchId, cutOptionId);
  return items.filter(
    (item) => getCartItemKey(item.batchId, item.cutOptionId) !== targetKey
  );
}

export function computeCartSubtotalPkr(items: CartItem[]): number {
  return items.reduce(
    (sum, item) =>
      sum +
      calculateCatchLinePricePkr(
        item.pricePerKgPkr,
        item.cutFeePerKgPkr,
        item.weightGrams
      ),
    0
  );
}

export function computeDeliveryFeePkr(
  subtotalPkr: number,
  zone: DeliveryZone | null
): number {
  if (!zone || subtotalPkr === 0) return 0;
  if (zone.freeAbovePkr !== null && subtotalPkr >= zone.freeAbovePkr) {
    return 0;
  }
  return zone.feePkr;
}
