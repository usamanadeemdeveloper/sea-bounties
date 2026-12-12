import type { Metadata } from 'next';
import { Noto_Sans_Arabic, Plus_Jakarta_Sans } from 'next/font/google';
import NextTopLoader from 'nextjs-toploader';
import type { ReactNode } from 'react';
import './globals.css';
import { CartProvider } from '@/features/cart/context/CartContext';
import { CartDrawer } from '@/features/cart/components/CartDrawer';
import { SupportConciergeSheet } from '@/features/ai/components/SupportConciergeSheet';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ToastProvider } from '@/components/ui/ToastContext';
import { Toaster } from '@/components/ui/sonner';
import { getSiteUrl } from '@/lib/config/site';
import { LocaleProvider } from '@/lib/i18n/LocaleContext';
import { getServerLocale } from '@/lib/i18n/server';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-urdu',
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'Sea Bounties Karachi | Fresh Morning Catch Fish Delivery',
    template: '%s | Sea Bounties Karachi',
  },
  description:
    'Order wild-caught White Pomfret, Surmai, Red Snapper, and Jumbo Tiger Prawns in Karachi. Cleaned, cut to order, and delivered chilled from harbor to home.',
  manifest: '/manifest.webmanifest',
  openGraph: {
    type: 'website',
    locale: 'en_PK',
    siteName: 'Sea Bounties Karachi',
  },
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const locale = await getServerLocale();

  return (
    <html
      lang={locale === 'roman' ? 'en' : locale}
      dir={locale === 'ur' ? 'rtl' : 'ltr'}
      className={`${jakarta.variable} ${notoSansArabic.variable} ${jakarta.className}`}
    >
      <body className="flex min-h-screen flex-col">
        <NextTopLoader color="#e85d3f" height={3} showSpinner={false} shadow="0 0 10px #e85d3f" />
        <LocaleProvider initialLocale={locale}>
          <ToastProvider>
            <CartProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
              <CartDrawer />
              <SupportConciergeSheet />
              <Toaster position={locale === 'ur' ? 'bottom-left' : 'bottom-right'} richColors />
            </CartProvider>
          </ToastProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
