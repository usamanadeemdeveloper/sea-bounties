'use client';

import { CheckCircle2, Info } from 'lucide-react';
import { getLocalizedOrderStatusBadge } from '../lib/orderStatus';
import type { OrderStatus } from '../types/order.types';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Badge } from '@/components/ui/Badge';

interface OrderStatusProgressProps {
  status: OrderStatus;
  title: string;
  bookmarkHint: string;
}

export function OrderStatusProgress({
  status,
  title,
  bookmarkHint,
}: OrderStatusProgressProps) {
  const { t } = useLocale();
  const statusBadge = getLocalizedOrderStatusBadge(status, t);

  const progressSteps: { key: OrderStatus; label: string }[] = [
    { key: 'pending', label: t.orderConfirmation.statusStepPending },
    { key: 'confirmed', label: t.orderConfirmation.statusStepConfirmed },
    { key: 'cleaning', label: t.orderConfirmation.statusStepCleaning },
    { key: 'out_for_delivery', label: t.orderConfirmation.statusStepDispatched },
    { key: 'delivered', label: t.orderConfirmation.statusStepDelivered },
  ];

  const currentIndex = progressSteps.findIndex((s) => s.key === status);

  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-ocean-900/60">
          {title}
        </p>
        <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
      </div>

      {status !== 'cancelled' && (
        <div className="mt-4 grid grid-cols-5 gap-1.5">
          {progressSteps.map((step, idx) => {
            const done = currentIndex >= idx;
            return (
              <div key={step.key} className="space-y-1.5">
                <div
                  className={`h-1.5 rounded-full transition-colors ${
                    done ? 'bg-ocean-700' : 'bg-sand-200'
                  }`}
                />
                <div className="flex items-center gap-1">
                  {done && (
                    <CheckCircle2 className="hidden h-3 w-3 shrink-0 text-ocean-700 sm:inline" />
                  )}
                  <span
                    className={`truncate text-[10px] font-semibold sm:text-[11px] ${
                      done ? 'text-ocean-950' : 'text-ocean-900/45'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-3.5 flex items-start gap-2 rounded-xl bg-sand-50 px-3 py-2 text-xs text-ocean-900/75">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ocean-700" />
        <span>{bookmarkHint}</span>
      </div>
    </div>
  );
}
