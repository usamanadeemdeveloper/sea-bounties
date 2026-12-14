import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { CartDrawer } from '@/features/cart/components/CartDrawer';
import { CartProvider } from '@/features/cart/context/CartContext';

const SupportConciergeSheet = dynamic(() =>
  import('@/features/ai/components/SupportConciergeSheet').then((m) => m.SupportConciergeSheet)
);

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />
      <SupportConciergeSheet />
    </CartProvider>
  );
}
