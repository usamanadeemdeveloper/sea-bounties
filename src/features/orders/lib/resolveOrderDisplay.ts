import type {
  CatchBatchItem,
  DeliverySlotOption,
  PaymentMethodOption,
} from '@/features/catalog/types/catalog.types';
import {
  localizeCutOption,
  localizeDeliverySlot,
  localizePaymentMethod,
  localizeSpecies,
} from '@/lib/i18n/catalogContent';
import type { AppLocale } from '@/lib/i18n/types';
import type { OrderSummary } from '../types/orderConfirmation.types';

export function resolveOrderDisplay(
  order: OrderSummary,
  matchedMethod: PaymentMethodOption | null | undefined,
  deliverySlots: DeliverySlotOption[],
  locale: AppLocale,
  batches: CatchBatchItem[] = []
) {
  const paymentMethod = matchedMethod ? localizePaymentMethod(matchedMethod, locale) : undefined;
  const rawSlot = deliverySlots.find((s) => s.slug === order.deliverySlot);
  const slotLabel = rawSlot ? localizeDeliverySlot(rawSlot, locale).label : order.deliverySlot;

  const speciesByName = new Map<string, string>();
  const cutsByLabel = new Map<string, string>();

  for (const batch of batches) {
    const localizedSpecies = localizeSpecies(batch.species, locale);
    speciesByName.set(batch.species.name.trim().toLowerCase(), localizedSpecies.name);

    for (const cut of batch.allowedCuts) {
      const localizedCut = localizeCutOption(cut, locale);
      cutsByLabel.set(cut.label.trim().toLowerCase(), localizedCut.label);
    }
  }

  const localizedItems =
    locale === 'en'
      ? order.items
      : order.items.map((item) => ({
          ...item,
          speciesName:
            speciesByName.get(item.speciesName.trim().toLowerCase()) ?? item.speciesName,
          cutLabel: cutsByLabel.get(item.cutLabel.trim().toLowerCase()) ?? item.cutLabel,
        }));

  return {
    paymentMethod,
    paymentMethodLabel: paymentMethod?.label ?? order.paymentMethod,
    slotLabel,
    localizedItems,
  };
}
