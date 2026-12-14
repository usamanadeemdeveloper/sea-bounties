import type { Metadata } from 'next';
import {
  getActiveDeliverySlots,
  getActiveDeliveryZones,
  getActivePaymentMethods,
  getStoreSettings,
} from '@/features/catalog/repositories/catalog.repository';
import { CheckoutForm } from '@/features/orders/components/CheckoutForm';
import { buildCheckoutDefaults } from '@/features/orders/lib/checkoutDefaults';
import { getLatestCustomerDefaults } from '@/features/orders/repositories/order.repository';
import { getCustomerDisplayIdentity } from '@/features/auth/lib/phoneAuth';
import { requireCustomer } from '@/features/auth/lib/requireCustomer';
import { getServerTranslations } from '@/lib/i18n/server';
import { createSignedFormToken } from '@/lib/security/botVerification';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Karachi Checkout',
  description: 'Confirm your fresh catch delivery slot and address in Karachi.',
};

export default async function CheckoutPage() {
  const user = await requireCustomer('/checkout');

  const [zones, slots, paymentMethods, settings, savedDefaults, { t }] = await Promise.all([
    getActiveDeliveryZones(),
    getActiveDeliverySlots(),
    getActivePaymentMethods(),
    getStoreSettings(),
    getLatestCustomerDefaults(user.id),
    getServerTranslations(),
  ]);

  const { phone } = getCustomerDisplayIdentity(user);
  const defaults = buildCheckoutDefaults(user, savedDefaults, phone);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-ocean-950">{t.checkout.title}</h1>
        <p className="mt-1.5 text-sm text-ocean-900/75">{t.checkout.subtitle}</p>
      </div>

      <CheckoutForm
        zones={zones}
        slots={slots}
        paymentMethods={paymentMethods}
        isStoreOpen={settings.isStoreOpen}
        formToken={createSignedFormToken()}
        defaults={defaults}
      />
    </div>
  );
}
