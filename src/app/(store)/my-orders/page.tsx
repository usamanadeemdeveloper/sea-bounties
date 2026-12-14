import type { Metadata } from 'next';
import { getCustomerDisplayIdentity } from '@/features/auth/lib/phoneAuth';
import { requireCustomer } from '@/features/auth/lib/requireCustomer';
import { MyOrdersHeader } from '@/features/orders/components/MyOrdersHeader';
import { OrderListItem } from '@/features/orders/components/OrderListItem';
import { OrdersEmptyState } from '@/features/orders/components/OrdersEmptyState';
import { getOrdersByUserId } from '@/features/orders/repositories/order.repository';
import { getServerTranslations } from '@/lib/i18n/server';

export const metadata: Metadata = {
  title: 'My Orders — Sea Bounties Karachi',
  description: 'View your past and active Sea Bounties fresh catch orders.',
};

export default async function MyOrdersPage() {
  const user = await requireCustomer('/my-orders');

  const [orders, { locale, isRtl, t }] = await Promise.all([
    getOrdersByUserId(user.id),
    getServerTranslations(),
  ]);
  const { label } = getCustomerDisplayIdentity(user);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <MyOrdersHeader customerLabel={label} t={t} />

      {orders.length === 0 ? (
        <OrdersEmptyState t={t} />
      ) : (
        <div className="mt-6 space-y-3.5">
          {orders.map((order) => (
            <OrderListItem
              key={order.orderCode}
              order={order}
              locale={locale}
              isRtl={isRtl}
              t={t}
            />
          ))}
        </div>
      )}
    </div>
  );
}
