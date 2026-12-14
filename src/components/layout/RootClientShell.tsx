'use client';

import dynamic from 'next/dynamic';
import type { Locale } from '@/lib/i18n/translations';

const NextTopLoader = dynamic(() => import('nextjs-toploader'), { ssr: false });
const Toaster = dynamic(
  () => import('@/components/ui/sonner').then((m) => m.Toaster),
  { ssr: false }
);

export function RootClientShell({ locale }: { locale: Locale }) {
  return (
    <>
      <NextTopLoader color="#e85d3f" height={3} showSpinner={false} shadow="0 0 10px #e85d3f" />
      <Toaster position={locale === 'ur' ? 'bottom-left' : 'bottom-right'} richColors />
    </>
  );
}
