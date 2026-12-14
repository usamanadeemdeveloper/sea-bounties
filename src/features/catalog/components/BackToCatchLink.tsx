import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Translations } from '@/lib/i18n/types';

interface BackToCatchLinkProps {
  isRtl: boolean;
  t: Translations;
}

export function BackToCatchLink({ isRtl, t }: BackToCatchLinkProps) {
  const Arrow = isRtl ? ArrowRight : ArrowLeft;

  return (
    <Link
      href="/#todays-catch"
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean-800 hover:text-coral-600"
    >
      <Arrow className="h-4 w-4" />
      {t.catalog.backToTodaysCatch}
    </Link>
  );
}
