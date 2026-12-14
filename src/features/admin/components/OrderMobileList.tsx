'use client';

import type { AdminOrderSummary } from '@/features/orders/types/order.types';
import { OrderMobileCard } from './OrderMobileCard';

interface OrderMobileListProps {
  orders: AdminOrderSummary[];
  onManage: (order: AdminOrderSummary) => void;
}

export function OrderMobileList({ orders, onManage }: OrderMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {orders.map((order) => (
        <OrderMobileCard key={order.id} order={order} onManage={onManage} />
      ))}
    </div>
  );
}