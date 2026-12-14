import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireCustomer } from '@/features/auth/lib/requireCustomer';
import {
  getActiveCatchBatches,
  getActiveDeliverySlots,
  getPaymentMethodBySlug,
} from '@/features/catalog/repositories/catalog.repository';
import { CatchAlertPrompt } from '@/features/notifications/components/CatchAlertPrompt';
import { OrderConfirmationHeader } from '@/features/orders/components/OrderConfirmationHeader';
import { OrderItemsCard } from '@/features/orders/components/OrderItemsCard';
import { OrderLiveSync } from '@/features/orders/components/OrderLiveSync';
import { OrderMetaGrid } from '@/features/orders/components/OrderMetaGrid';
import { OrderPaymentPanel } from '@/features/orders/components/OrderPaymentPanel';
import { OrderStatusProgress } from '@/features/orders/components/OrderStatusProgress';
import { canViewOrder } from '@/features/orders/lib/canViewOrder';
import { resolveOrderDisplay } from '@/features/orders/lib/resolveOrderDisplay';
import { getPublicOrderPaymentSummary } from '@/features/orders/repositories/order.repository';
import { buildWhatsAppOrderUrl } from '@/features/orders/services/order.service';
import { getServerTranslations } from '@/lib/i18n/server';

export const metadata: Metadata = {
  title: 'Order Confirmation',
  robots: { index: false, follow: false },
};

interface OrderConfirmationPageProps {
  params: Promise<{ code: string }>;
}

export default async function OrderConfirmationPage({ params }: OrderConfirmationPageProps) {
  const { code } = await params;
  const user = await requireCustomer(`/orders/${code}`);

  const [order, deliverySlots, batches, { locale, t }] = await Promise.all([
    getPublicOrderPaymentSummary(code),
    getActiveDeliverySlots(),
    getActiveCatchBatches(),
    getServerTranslations(),
  ]);

  if (!order || !canViewOrder(user, order)) {
    notFound();
  }

  const matchedMethod = await getPaymentMethodBySlug(order.paymentMethod);
  const { paymentMethod, paymentMethodLabel, slotLabel, localizedItems } =
    resolveOrderDisplay(order, matchedMethod, deliverySlots, locale, batches);

  const localizedOrder = { ...order, items: localizedItems };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <OrderLiveSync
        orderCode={order.orderCode}
        orderStatus={order.status}
        paymentStatus={order.paymentStatus}
      />

      <OrderConfirmationHeader
        orderCode={order.orderCode}
        whatsappUrl={buildWhatsAppOrderUrl(order.orderCode, order.totalPkr)}
        t={t}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-7">
          <OrderMetaGrid
            paymentMethodLabel={paymentMethodLabel}
            slotLabel={slotLabel}
            totalPkr={order.totalPkr}
            locale={locale}
            t={t}
          />
          <OrderStatusProgress
            status={order.status}
            title={t.orderConfirmation.orderStatus}
            bookmarkHint={t.orderConfirmation.bookmarkHint}
          />
          <OrderItemsCard order={localizedOrder} locale={locale} t={t} />
        </div>

        <div className="space-y-4 lg:col-span-5">
          <OrderPaymentPanel
            order={order}
            paymentMethod={paymentMethod}
            paymentMethodLabel={paymentMethodLabel}
            locale={locale}
            t={t}
          />
          <div className="flex justify-center rounded-2xl border border-sand-200 bg-white p-4">
            <CatchAlertPrompt label={t.orderConfirmation.browserAlertsLabel} />
          </div>
        </div>
      </div>
    </div>
  );
}
