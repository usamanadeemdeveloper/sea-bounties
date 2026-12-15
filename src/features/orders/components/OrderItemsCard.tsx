import type { ReactNode } from 'react';
import { Snowflake } from 'lucide-react';
import { formatPkrLocalized, formatWeightLocalized } from '@/lib/i18n/catalogContent';
import type { AppLocale, Translations } from '@/lib/i18n/types';
import type { OrderSummary } from '../types/orderConfirmation.types';

interface OrderItemsCardProps {
  order: OrderSummary;
  locale: AppLocale;
  t: Translations;
}

function SummaryRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between text-ocean-900/75">
      <span>{label}</span>
      <span className="font-semibold text-ocean-950">{value}</span>
    </div>
  );
}

export function OrderItemsCard({ order, locale, t }: OrderItemsCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-200 bg-sand-50/80 px-4 py-3 sm:px-5">
        <p className="text-xs font-bold uppercase tracking-wider text-ocean-900/70">
          {t.orderConfirmation.orderedItems} ({order.items.length})
        </p>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ocean-800">
          <Snowflake className="h-3.5 w-3.5 text-ocean-600" />
          {t.orderConfirmation.vacuumPacked}
        </span>
      </div>

      <div className="divide-y divide-sand-100 px-4 sm:max-h-60 sm:overflow-y-auto sm:px-5">
        {order.items.map((item, idx) => (
          <div
            key={`${item.speciesName}-${item.cutLabel}-${idx}`}
            className="flex items-center justify-between gap-3 py-3 text-sm"
          >
            <div className="min-w-0">
              <p className="truncate font-bold text-ocean-950">{item.speciesName}</p>
              <p className="text-xs text-ocean-900/65">
                {item.cutLabel} • {formatWeightLocalized(item.weightGrams, locale)}
              </p>
            </div>
            <span className="shrink-0 font-bold text-ocean-950">
              {formatPkrLocalized(item.lineTotalPkr, locale)}
            </span>
          </div>
        ))}
      </div>

      <div className="space-y-1.5 border-t border-sand-200 bg-sand-50/60 px-4 py-3 text-xs sm:px-5">
        <SummaryRow
          label={t.orderConfirmation.subtotal}
          value={formatPkrLocalized(order.subtotalPkr, locale)}
        />
        <SummaryRow
          label={t.orderConfirmation.chilledVan}
          value={
            order.deliveryFeePkr > 0
              ? formatPkrLocalized(order.deliveryFeePkr, locale)
              : t.orderConfirmation.free
          }
        />
        <div className="flex items-center justify-between border-t border-sand-200 pt-1.5 text-sm font-extrabold text-ocean-950">
          <span>{t.orderConfirmation.totalPayable}</span>
          <span>{formatPkrLocalized(order.totalPkr, locale)}</span>
        </div>
      </div>
    </div>
  );
}
