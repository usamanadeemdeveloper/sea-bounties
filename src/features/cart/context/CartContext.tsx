'use client';

import {
  createContext,
  useCallback,
  useMemo,
  useState,
  useSyncExternalStore,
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
const EMPTY_CART: CartItem[] = [];

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedItems: CartItem[] = EMPTY_CART;

function getCartSnapshot(): CartItem[] {
  if (typeof window === 'undefined') return EMPTY_CART;
  if (cachedRaw !== undefined) return cachedItems;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = persistedCartSchema.safeParse(JSON.parse(raw));
    cachedItems = parsed.success ? parsed.data : EMPTY_CART;
    return cachedItems;
  } catch {
    cachedRaw = null;
    cachedItems = EMPTY_CART;
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribeCartStore(listener: () => void) {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

function writeCartSnapshot(updater: (prev: CartItem[]) => CartItem[]) {
  const next = updater(getCartSnapshot());
  const raw = JSON.stringify(next);
  cachedRaw = raw;
  cachedItems = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Keep in-memory state if localStorage is blocked or full
  }
  listeners.forEach((listener) => listener());
}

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
  const items = useSyncExternalStore(
    subscribeCartStore,
    getCartSnapshot,
    getServerCartSnapshot
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((incoming: CartItem) => {
    writeCartSnapshot((prev) => upsertCartItem(prev, incoming));
  }, []);

  const updateWeight = useCallback(
    (batchId: string, cutOptionId: string, weightGrams: number) => {
      writeCartSnapshot((prev) =>
        updateCartItemWeight(prev, batchId, cutOptionId, weightGrams)
      );
    },
    []
  );

  const removeItem = useCallback((batchId: string, cutOptionId: string) => {
    writeCartSnapshot((prev) => removeCartItem(prev, batchId, cutOptionId));
  }, []);

  const clearCart = useCallback(() => {
    writeCartSnapshot(() => EMPTY_CART);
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
