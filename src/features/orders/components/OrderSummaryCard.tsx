'use client';

import type { CartItem } from '@/features/cart/types/cart.types';
import type { DeliveryZone } from '@/features/catalog/types/catalog.types';
import { calculateCatchLinePricePkr } from '@/features/catalog/services/pricing.service';
import {
  formatPkrLocalized,
  formatWeightLocalized,
  localizeDeliveryZone,
  localizeSpeciesName,
} from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface OrderSummaryCardProps {
  items: CartItem[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  selectedZone: DeliveryZone | null;
}

export function OrderSummaryCard({
  items,
  subtotalPkr,
  deliveryFeePkr,
  totalPkr,
  selectedZone,
}: OrderSummaryCardProps) {
  const { locale, t } = useLocale();
  const localizedZone = selectedZone ? localizeDeliveryZone(selectedZone, locale) : null;
  const remainingForFreeDelivery =
    localizedZone?.freeAbovePkr && deliveryFeePkr > 0
      ? Math.max(0, localizedZone.freeAbovePkr - subtotalPkr)
      : 0;

  return (
    <Card className="h-fit rounded-2xl border border-sand-200 bg-white p-5 ring-0 shadow-sm sm:p-6 lg:sticky lg:top-24">
      <CardHeader className="flex flex-row items-center justify-between gap-2 p-0 pb-4">
        <CardTitle className="text-lg font-extrabold text-ocean-950">
          {t.checkout.orderSummary}
        </CardTitle>
        <Badge variant="sand">
          {items.length}{' '}
          {items.length === 1 ? t.checkout.itemSingular : t.checkout.itemPlural}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4 p-0">
        <div className="max-h-64 space-y-3 overflow-y-auto pe-1">
          {items.map((item) => {
            const lineTotal = calculateCatchLinePricePkr(
              item.pricePerKgPkr,
              item.cutFeePerKgPkr,
              item.weightGrams
            );
            return (
              <div
                key={`${item.batchId}-${item.cutOptionId}`}
                className="flex items-start justify-between gap-3 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ocean-950">
                    {localizeSpeciesName(item.speciesSlug, item.speciesName, locale)} ·{' '}
                    {formatWeightLocalized(item.weightGrams, locale)}
                  </p>
                  <p className="text-xs text-ocean-900/65">{item.cutLabel}</p>
                </div>
                <span className="shrink-0 font-bold text-ocean-950">
                  {formatPkrLocalized(lineTotal, locale)}
                </span>
              </div>
            );
          })}
        </div>

        {remainingForFreeDelivery > 0 && (
          <div className="rounded-xl bg-ocean-50 px-3 py-2 text-xs font-medium text-ocean-800">
            {t.checkout.freeDeliveryHintPrefix}{' '}
            <strong>{formatPkrLocalized(remainingForFreeDelivery, locale)}</strong>{' '}
            {t.checkout.freeDeliveryHintMid} {localizedZone?.name}.
          </div>
        )}

        <Separator className="bg-sand-100" />

        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-ocean-900/75">
            <span>{t.checkout.catchSubtotal}</span>
            <span className="font-semibold text-ocean-950">
              {formatPkrLocalized(subtotalPkr, locale)}
            </span>
          </div>
          <div className="flex justify-between gap-2 text-ocean-900/75">
            <span className="truncate">
              {t.checkout.chilledVan}
              {localizedZone ? ` (${localizedZone.estimatedWindow})` : ''}
            </span>
            <span className="shrink-0 font-semibold text-ocean-950">
              {deliveryFeePkr === 0 ? (
                <Badge variant="ocean">{t.checkout.free}</Badge>
              ) : (
                formatPkrLocalized(deliveryFeePkr, locale)
              )}
            </span>
          </div>
          <Separator className="my-2 bg-sand-100" />
          <div className="flex justify-between text-base font-extrabold text-ocean-950">
            <span>{t.checkout.totalPayable}</span>
            <span>{formatPkrLocalized(totalPkr, locale)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
