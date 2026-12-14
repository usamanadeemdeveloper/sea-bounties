'use client';

import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Button } from '@/components/ui/Button';

const SupportConciergeSheet = dynamic(
  () => import('./SupportConciergeSheet').then((m) => m.SupportConciergeSheet),
  { ssr: false }
);

export function SupportConciergeLauncher() {
  const pathname = usePathname();
  const { isRtl, t } = useLocale();
  const [activated, setActivated] = useState(false);

  if (pathname.startsWith('/admin') || pathname.startsWith('/concierge')) {
    return null;
  }

  if (activated) {
    return <SupportConciergeSheet defaultOpen />;
  }

  return (
    <div
      className={`fixed bottom-4 z-40 sm:bottom-6 ${
        isRtl ? 'left-4 sm:left-6' : 'right-4 sm:right-6'
      }`}
    >
      <Button
        type="button"
        variant="primary"
        size="md"
        onClick={() => setActivated(true)}
        className="h-11 rounded-full px-4 shadow-lg"
      >
        <MessageCircle className="h-4 w-4 text-coral-500" />
        <span>{t.concierge.buttonLabel}</span>
      </Button>
    </div>
  );
}
