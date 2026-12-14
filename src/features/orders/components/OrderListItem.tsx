import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatOrderDate } from '@/lib/formatters/date';
import { formatPkrLocalized } from '@/lib/i18n/catalogContent';
import type { AppLocale, Translations } from '@/lib/i18n/types';
import {
  getLocalizedOrderStatusBadge,
  getLocalizedPaymentStatusBadge,
} from '../lib/orderStatus';
import type { PublicOrderPaymentSummary } from '../types/order.types';

type CustomerOrder = PublicOrderPaymentSummary;

interface OrderListItemProps {
  order: CustomerOrder;
  locale: AppLocale;
  isRtl: boolean;
  t: Translations;
}

export function OrderListItem({ order, locale, isRtl, t }: OrderListItemProps) {
  const statusBadge = getLocalizedOrderStatusBadge(order.status, t);
  const paymentBadge = getLocalizedPaymentStatusBadge(order.paymentStatus, t);
  const itemCount = order.items.length;
  const Arrow = isRtl ? ArrowLeft : ArrowRight;

  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm transition-colors hover:border-ocean-300">
      <CardContent className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-extrabold text-ocean-950" dir="ltr">
              {order.orderCode}
            </span>
            <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
            <Badge variant={paymentBadge.variant}>{paymentBadge.label}</Badge>
          </div>
          <p className="text-xs text-ocean-900/70">
            {formatOrderDate(order.createdAt)} • {itemCount}{' '}
            {itemCount === 1 ? t.myOrders.itemSingular : t.myOrders.itemPlural}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          <span className="text-base font-extrabold text-ocean-950">
            {formatPkrLocalized(order.totalPkr, locale)}
          </span>
          <Link
            href={`/orders/${order.orderCode}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-ocean-800 px-3.5 text-xs font-bold text-white hover:bg-ocean-900"
          >
            {t.myOrders.viewDetails}
            <Arrow className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
