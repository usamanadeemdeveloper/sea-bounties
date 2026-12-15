'use client';

import {
  CheckCircle2,
  Clock,
  Info,
  PackageCheck,
  Sparkles,
  Truck,
  XCircle,
} from 'lucide-react';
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

  const progressSteps = [
    { key: 'pending' as const, label: t.orderConfirmation.statusStepPending, icon: Clock },
    { key: 'confirmed' as const, label: t.orderConfirmation.statusStepConfirmed, icon: CheckCircle2 },
    { key: 'cleaning' as const, label: t.orderConfirmation.statusStepCleaning, icon: Sparkles },
    { key: 'out_for_delivery' as const, label: t.orderConfirmation.statusStepDispatched, icon: Truck },
    { key: 'delivered' as const, label: t.orderConfirmation.statusStepDelivered, icon: PackageCheck },
  ];

  const currentIndex = progressSteps.findIndex((s) => s.key === status);
  const currentStep = currentIndex >= 0 ? progressSteps[currentIndex] : undefined;

  return (
    <div className="rounded-2xl border border-sand-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-ocean-900/60">
          {title}
        </p>
        <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
      </div>

      {status === 'cancelled' ? (
        <div className="mt-3.5 flex items-center gap-2.5 rounded-xl border border-coral-500/20 bg-coral-500/10 px-3.5 py-2.5 text-xs font-semibold text-coral-600">
          <XCircle className="h-4 w-4 shrink-0" />
          <span>{statusBadge.label}</span>
        </div>
      ) : (
        <div className="mt-4">
          <div className="relative flex items-start justify-between">
            <div
              aria-hidden="true"
              className="absolute inset-x-4 top-4 h-0.5 bg-sand-200"
            />
            {currentIndex > 0 && (
              <div
                aria-hidden="true"
                className="absolute inset-s-4 top-4 h-0.5 bg-ocean-700 transition-all duration-300"
                style={{
                  width: `calc(${(currentIndex / (progressSteps.length - 1)) * 100}% - 2rem)`,
                }}
              />
            )}

            {progressSteps.map((step, idx) => {
              const Icon = step.icon;
              const isDone = currentIndex > idx;
              const isCurrent = currentIndex === idx;
              const isReached = currentIndex >= idx;

              return (
                <div
                  key={step.key}
                  className="relative z-10 flex flex-1 flex-col items-center text-center"
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors ${
                      isCurrent
                        ? 'border-ocean-700 bg-ocean-800 text-white ring-4 ring-ocean-100'
                        : isDone
                          ? 'border-ocean-700 bg-ocean-700 text-white'
                          : 'border-sand-200 bg-white text-ocean-900/35'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span
                    className={`mt-1.5 hidden text-[11px] font-semibold sm:block ${
                      isReached ? 'text-ocean-950' : 'text-ocean-900/45'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          {currentStep && (
            <div className="mt-3 flex items-center justify-between rounded-xl bg-ocean-50/70 px-3 py-2 text-xs sm:hidden">
              <span className="font-bold text-ocean-950">{currentStep.label}</span>
              <span className="font-semibold text-ocean-700">
                {currentIndex + 1} / {progressSteps.length}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="mt-3.5 flex items-start gap-2 rounded-xl bg-sand-50 px-3 py-2.5 text-xs leading-relaxed text-ocean-900/75">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ocean-700" />
        <span>{bookmarkHint}</span>
      </div>
    </div>
  );
}
