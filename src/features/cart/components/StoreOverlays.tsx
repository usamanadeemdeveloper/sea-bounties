'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { SupportConciergeLauncher } from '@/features/ai/components/SupportConciergeLauncher';
import { useCart } from '../hooks/useCart';

const CartDrawer = dynamic(
  () => import('./CartDrawer').then((m) => m.CartDrawer),
  { ssr: false }
);

export function StoreOverlays() {
  const { isDrawerOpen } = useCart();
  const [hasOpenedCart, setHasOpenedCart] = useState(false);

  if (isDrawerOpen && !hasOpenedCart) {
    setHasOpenedCart(true);
  }

  return (
    <>
      {hasOpenedCart && <CartDrawer />}
      <SupportConciergeLauncher />
    </>
  );
}
