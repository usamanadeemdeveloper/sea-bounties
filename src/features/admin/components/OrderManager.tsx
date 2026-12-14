'use client';

import dynamic from 'next/dynamic';
import type { AdminOrderSummary } from '@/features/orders/types/order.types';
import {
  ORDER_FILTER_OPTIONS,
  ORDER_SORT_OPTIONS,
  useOrderManager,
} from '../hooks/useOrderManager';
import { Card } from '@/components/ui/card';
import { AdminFilterBar } from './AdminFilterBar';
import { OrderMobileList } from './OrderMobileList';
import { OrderTable } from './OrderTable';

const OrderDetailDialog = dynamic(() =>
  import('./OrderDetailDialog').then((m) => m.OrderDetailDialog)
);

export function OrderManager({ orders }: { orders: AdminOrderSummary[] }) {
  const {
    search,
    setSearch,
    statusFilter,
    handleStatusFilterChange,
    sortBy,
    setSortBy,
    selectedOrder,
    setSelectedOrder,
    visibleOrders,
    handleOrderDialogOpenChange,
  } = useOrderManager(orders);

  if (orders.length === 0) {
    return (
      <Card className="rounded-2xl border border-dashed border-sand-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm font-semibold text-ocean-950">No live orders yet</p>
        <p className="mt-1 text-xs text-ocean-900/65">
          Once connected to Supabase, incoming Karachi orders appear here for dispatch.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-ocean-950">Orders ({visibleOrders.length})</h2>
        <p className="text-xs text-ocean-900/70">
          Tap any order to inspect items, verify payment receipts, or update dispatch status.
        </p>
      </div>

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search order #, name, phone, or area..."
        filterValue={statusFilter}
        onFilterChange={handleStatusFilterChange}
        filterOptions={ORDER_FILTER_OPTIONS}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={ORDER_SORT_OPTIONS}
      />

      {visibleOrders.length === 0 ? (
        <Card className="rounded-2xl border border-sand-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-ocean-900/70">No orders match your search or filter.</p>
        </Card>
      ) : (
        <>
          <OrderMobileList orders={visibleOrders} onManage={setSelectedOrder} />
          <OrderTable orders={visibleOrders} onManage={setSelectedOrder} />
        </>
      )}

      <OrderDetailDialog
        order={selectedOrder}
        onOpenChange={handleOrderDialogOpenChange}
      />
    </div>
  );
}
