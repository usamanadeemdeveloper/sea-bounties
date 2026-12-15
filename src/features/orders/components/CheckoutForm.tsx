'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { AlertCircle } from 'lucide-react';
import type {
  DeliverySlotOption,
  DeliveryZone,
  PaymentMethodOption,
} from '@/features/catalog/types/catalog.types';
import { useCheckoutForm } from '../hooks/useCheckoutForm';
import { OrderSummaryCard } from './OrderSummaryCard';
import {
  localizeDeliverySlot,
  localizeDeliveryZone,
  localizePaymentMethod,
} from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
import { useLiveStockSnapshot } from '@/features/catalog/hooks/useLiveStock';
import type { CustomerOrderDefaults } from '../types/order.types';

interface CheckoutFormProps {
  zones: DeliveryZone[];
  slots: DeliverySlotOption[];
  paymentMethods: PaymentMethodOption[];
  isStoreOpen?: boolean;
  formToken?: string;
  defaults?: Partial<CustomerOrderDefaults>;
}

export function CheckoutForm({
  zones,
  slots,
  paymentMethods,
  isStoreOpen = true,
  formToken,
  defaults,
}: CheckoutFormProps) {
  const { locale, t } = useLocale();

  const localizedZones = useMemo(
    () => zones.map((zone) => localizeDeliveryZone(zone, locale)),
    [zones, locale]
  );
  const localizedSlots = useMemo(
    () => slots.map((slot) => localizeDeliverySlot(slot, locale)),
    [slots, locale]
  );
  const localizedPayments = useMemo(
    () => paymentMethods.map((pm) => localizePaymentMethod(pm, locale)),
    [paymentMethods, locale]
  );

  const {
    items,
    subtotalPkr,
    deliveryFeePkr,
    totalPkr,
    selectedZoneId,
    setSelectedZoneId,
    selectedZone,
    idempotencyKey,
    serializedItems,
    state,
    formAction,
    isPending,
  } = useCheckoutForm(localizedZones, defaults?.deliveryZoneId);

  const { stockById, isStoreOpen: liveStoreOpen } = useLiveStockSnapshot();
  const effectiveStoreOpen = liveStoreOpen ?? isStoreOpen;

  const stockConflicts = useMemo(() => {
    if (!stockById) return [];
    return items.filter((item) => {
      const live = stockById[item.batchId];
      if (!live) return false;
      return !live.isActive || live.remainingGrams < item.weightGrams;
    });
  }, [stockById, items]);
  const hasStockConflict = stockConflicts.length > 0;

  if (items.length === 0) {
    return (
      <Card className="rounded-2xl border border-sand-200 bg-white p-10 text-center ring-0 shadow-sm">
        <p className="text-base font-medium text-ocean-900">{t.checkout.emptyTitle}</p>
        <div className="mt-4">
          <Link
            href="/#todays-catch"
            className="inline-flex rounded-xl bg-ocean-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-ocean-900"
          >
            {t.checkout.browseCatch}
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <Card className="rounded-2xl border border-sand-200 bg-white p-6 ring-0 shadow-sm lg:col-span-2">
        <CardContent className="p-0">
          <form action={formAction} className="space-y-5">
            <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
            <input type="hidden" name="itemsJson" value={serializedItems} />
            {formToken && <input type="hidden" name="formToken" value={formToken} />}

            {state.status === 'error' && state.message && (
              <Alert
                variant="destructive"
                className="rounded-xl border-coral-500/30 bg-coral-500/10 text-coral-600"
              >
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm font-medium text-coral-600">
                  {state.message}
                </AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="customerName" className="text-sm font-semibold text-ocean-950">
                  {t.checkout.fullName}
                </Label>
                <Input
                  id="customerName"
                  name="customerName"
                  required
                  defaultValue={defaults?.customerName ?? ''}
                  placeholder={t.checkout.fullNamePlaceholder}
                  className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
                />
                {state.fieldErrors?.customerName?.[0] && (
                  <p className="text-xs text-coral-600">{state.fieldErrors.customerName[0]}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="customerPhone" className="text-sm font-semibold text-ocean-950">
                  {t.checkout.mobileNumber}
                </Label>
                <Input
                  id="customerPhone"
                  name="customerPhone"
                  required
                  defaultValue={defaults?.customerPhone ?? ''}
                  placeholder="03001234567"
                  dir="ltr"
                  className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
                />
                {state.fieldErrors?.customerPhone?.[0] && (
                  <p className="text-xs text-coral-600">{state.fieldErrors.customerPhone[0]}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deliveryZoneId" className="text-sm font-semibold text-ocean-950">
                {t.checkout.deliveryArea}
              </Label>
              <Select
                name="deliveryZoneId"
                value={selectedZoneId}
                onValueChange={(value) => value && setSelectedZoneId(value)}
                items={localizedZones.map((zone) => ({
                  value: zone.id,
                  label: `${zone.name} — ${zone.estimatedWindow}`,
                }))}
              >
                <SelectTrigger
                  id="deliveryZoneId"
                  className="h-10 w-full rounded-xl border-sand-200 bg-white px-3.5 text-sm"
                >
                  <SelectValue placeholder={t.checkout.selectArea} />
                </SelectTrigger>
                <SelectContent>
                  {localizedZones.map((zone) => (
                    <SelectItem key={zone.id} value={zone.id}>
                      {zone.name} — {zone.estimatedWindow}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="deliveryAddress" className="text-sm font-semibold text-ocean-950">
                {t.checkout.streetAddress}
              </Label>
              <Textarea
                id="deliveryAddress"
                name="deliveryAddress"
                rows={2}
                required
                defaultValue={defaults?.deliveryAddress ?? ''}
                placeholder={t.checkout.addressPlaceholder}
                className="rounded-xl border-sand-200 bg-white px-3.5 py-2.5 text-sm"
              />
              {state.fieldErrors?.deliveryAddress?.[0] && (
                <p className="text-xs text-coral-600">{state.fieldErrors.deliveryAddress[0]}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="deliverySlot" className="text-sm font-semibold text-ocean-950">
                  {t.checkout.deliverySlot}
                </Label>
                <Select
                  name="deliverySlot"
                  defaultValue={localizedSlots[0]?.slug ?? 'morning_8_12'}
                  items={localizedSlots.map((slot) => ({
                    value: slot.slug,
                    label: slot.label,
                  }))}
                >
                  <SelectTrigger
                    id="deliverySlot"
                    className="h-10 w-full rounded-xl border-sand-200 bg-white px-3.5 text-sm"
                  >
                    <SelectValue placeholder={t.checkout.selectSlot} />
                  </SelectTrigger>
                  <SelectContent>
                    {localizedSlots.map((slot) => (
                      <SelectItem key={slot.id} value={slot.slug}>
                        {slot.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="paymentMethod" className="text-sm font-semibold text-ocean-950">
                  {t.checkout.paymentMethod}
                </Label>
                <Select
                  name="paymentMethod"
                  defaultValue={localizedPayments[0]?.slug ?? 'cod'}
                  items={localizedPayments.map((pm) => ({
                    value: pm.slug,
                    label: pm.label,
                  }))}
                >
                  <SelectTrigger
                    id="paymentMethod"
                    className="h-10 w-full rounded-xl border-sand-200 bg-white px-3.5 text-sm"
                  >
                    <SelectValue placeholder={t.checkout.selectPaymentMethod} />
                  </SelectTrigger>
                  <SelectContent>
                    {localizedPayments.map((pm) => (
                      <SelectItem key={pm.id} value={pm.slug}>
                        {pm.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes" className="text-sm font-semibold text-ocean-950">
                {t.checkout.notesLabel}
              </Label>
              <Input
                id="notes"
                name="notes"
                placeholder={t.checkout.notesPlaceholder}
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>

            {hasStockConflict && (
              <Alert
                variant="destructive"
                className="rounded-xl border-coral-500/30 bg-coral-500/10 text-coral-600"
              >
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm font-medium text-coral-600">
                  Stock changed for{' '}
                  {stockConflicts.map((c) => c.speciesName).join(', ')} while you were checking out. Please adjust your basket before confirming.
                </AlertDescription>
              </Alert>
            )}

            {!effectiveStoreOpen && (
              <Alert
                variant="destructive"
                className="rounded-xl border-coral-500/30 bg-coral-500/10 text-coral-600"
              >
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm font-medium text-coral-600">
                  {t.checkout.storeClosedWarning}
                </AlertDescription>
              </Alert>
            )}

            <TurnstileWidget resetSignal={state} />

            <Button
              type="submit"
              variant="secondary"
              size="lg"
              disabled={isPending || !effectiveStoreOpen || hasStockConflict}
              className="w-full"
            >
              {!effectiveStoreOpen
                ? t.checkout.storeClosedBtn
                : isPending
                  ? t.checkout.reservingBtn
                  : t.checkout.confirmOrderBtn}
            </Button>
          </form>
        </CardContent>
      </Card>

      <OrderSummaryCard
        items={items}
        subtotalPkr={subtotalPkr}
        deliveryFeePkr={deliveryFeePkr}
        totalPkr={totalPkr}
        selectedZone={selectedZone}
      />
    </div>
  );
}
