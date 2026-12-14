import Link from 'next/link';
import { Package } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { Translations } from '@/lib/i18n/types';

interface OrdersEmptyStateProps {
  t: Translations;
}

export function OrdersEmptyState({ t }: OrdersEmptyStateProps) {
  return (
    <Card className="mt-6 rounded-2xl border border-dashed border-sand-200 bg-white p-10 text-center shadow-sm">
      <Package className="mx-auto h-9 w-9 text-ocean-700/50" />
      <p className="mt-3 text-sm font-semibold text-ocean-950">
        {t.myOrders.emptyTitle}
      </p>
      <p className="mt-1 text-xs text-ocean-900/70">
        {t.myOrders.emptySubtitle}
      </p>
      <Link
        href="/#todays-catch"
        className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-ocean-800 px-5 text-sm font-bold text-white hover:bg-ocean-900"
      >
        {t.myOrders.shopTodaysCatch}
      </Link>
    </Card>
  );
}
