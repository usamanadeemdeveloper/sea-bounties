import type { Metadata } from 'next';
import { Noto_Sans_Arabic, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';
import { RootClientShell } from '@/components/layout/RootClientShell';
import { SecurityNoticeListener } from '@/components/security/SecurityNoticeListener';
import { ToastProvider } from '@/components/ui/ToastContext';
import { TooltipProvider } from '@/components/ui/tooltip';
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
  const fontClasses =
    locale === 'ur'
      ? `${jakarta.variable} ${notoSansArabic.variable} ${jakarta.className}`
      : `${jakarta.variable} ${jakarta.className}`;

  return (
    <html
      lang={locale === 'roman' ? 'en' : locale}
      dir={locale === 'ur' ? 'rtl' : 'ltr'}
      className={fontClasses}
    >
      <body className="flex min-h-screen flex-col">
        <LocaleProvider initialLocale={locale}>
          <TooltipProvider>
            <ToastProvider>
              {children}
              <RootClientShell locale={locale} />
              <SecurityNoticeListener />
            </ToastProvider>
          </TooltipProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
