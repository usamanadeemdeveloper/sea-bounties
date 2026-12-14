import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { StoreOverlays } from '@/features/cart/components/StoreOverlays';
import { CartProvider } from '@/features/cart/context/CartContext';

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <StoreOverlays />
    </CartProvider>
  );
}
