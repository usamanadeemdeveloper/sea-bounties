'use client';

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem } from '../types/cart.types';
import { persistedCartSchema } from '../schemas/cart.schema';
import {
  computeCartSubtotalPkr,
  removeCartItem,
  updateCartItemWeight,
  upsertCartItem,
} from '../services/cart.service';

const STORAGE_KEY = 'sea-bounties-cart-v1';

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotalPkr: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: CartItem) => void;
  updateWeight: (batchId: string, cutOptionId: string, weightGrams: number) => void;
  removeItem: (batchId: string, cutOptionId: string) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = persistedCartSchema.safeParse(JSON.parse(raw));
        if (parsed.success) {
          setItems(parsed.data);
        }
      }
    } catch {
      // Ignore malformed storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((incoming: CartItem) => {
    setItems((prev) => upsertCartItem(prev, incoming));
  }, []);

  const updateWeight = useCallback(
    (batchId: string, cutOptionId: string, weightGrams: number) => {
      setItems((prev) => updateCartItemWeight(prev, batchId, cutOptionId, weightGrams));
    },
    []
  );

  const removeItem = useCallback((batchId: string, cutOptionId: string) => {
    setItems((prev) => removeCartItem(prev, batchId, cutOptionId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const subtotalPkr = useMemo(() => computeCartSubtotalPkr(items), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.length,
      subtotalPkr,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateWeight,
      removeItem,
      clearCart,
    }),
    [
      items,
      subtotalPkr,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateWeight,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
