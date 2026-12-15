import type { ReactNode } from 'react';
import { Clock } from 'lucide-react';
import { formatPkrLocalized } from '@/lib/i18n/catalogContent';
import type { AppLocale, Translations } from '@/lib/i18n/types';

interface OrderMetaGridProps {
  paymentMethodLabel: string;
  slotLabel: string;
  totalPkr: number;
  locale: AppLocale;
  t: Translations;
}

function MetaField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-bold uppercase tracking-wider text-ocean-900/55">
        {label}
      </p>
      {children}
    </div>
  );
}

export function OrderMetaGrid({
  paymentMethodLabel,
  slotLabel,
  totalPkr,
  locale,
  t,
}: OrderMetaGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3.5 rounded-2xl border border-sand-200 bg-white p-4 sm:grid-cols-3 sm:gap-3 sm:p-5">
      <MetaField label={t.orderConfirmation.paymentMethod}>
        <p className="mt-1 text-sm font-bold text-ocean-950">{paymentMethodLabel}</p>
      </MetaField>
      <MetaField label={t.orderConfirmation.deliverySlot}>
        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ocean-950">
          <Clock className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
          <span className="min-w-0 wrap-break-word">{slotLabel}</span>
        </p>
      </MetaField>
      <div className="col-span-2 border-t border-sand-100 pt-3 sm:col-span-1 sm:border-t-0 sm:pt-0">
        <MetaField label={t.orderConfirmation.totalPayable}>
          <p className="mt-1 text-base font-extrabold text-ocean-950">
            {formatPkrLocalized(totalPkr, locale)}
          </p>
        </MetaField>
      </div>
    </div>
  );
}
