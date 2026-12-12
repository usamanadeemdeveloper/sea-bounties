'use client';

import { MapPin, Phone, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AdminOrderSummary, OrderStatus } from '@/features/orders/types/order.types';
import { formatPkr } from '@/lib/formatters/currency';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AdminFilterBar } from './AdminFilterBar';
import { getOrderStatusBadge, getPaymentStatusBadge, ORDER_STATUS_OPTIONS } from '@/features/orders/lib/orderStatus';
import { OrderDetailDialog } from './OrderDetailDialog';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  ...ORDER_STATUS_OPTIONS,
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Sort: Newest First' },
  { value: 'total_desc', label: 'Sort: Highest Total' },
  { value: 'total_asc', label: 'Sort: Lowest Total' },
];

export function OrderManager({ orders }: { orders: AdminOrderSummary[] }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [sortBy, setSortBy] = useState('newest');
  const [selectedOrder, setSelectedOrder] = useState<AdminOrderSummary | null>(null);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!query) return true;
      return (
        o.orderCode.toLowerCase().includes(query) ||
        o.customerName.toLowerCase().includes(query) ||
        o.customerPhone.toLowerCase().includes(query) ||
        o.zoneName.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'total_desc':
          return b.totalPkr - a.totalPkr;
        case 'total_asc':
          return a.totalPkr - b.totalPkr;
        case 'newest':
        default:
          return b.createdAt.localeCompare(a.createdAt);
      }
    });
  }, [orders, search, statusFilter, sortBy]);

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
        onFilterChange={(v) => setStatusFilter(v as 'all' | OrderStatus)}
        filterOptions={FILTER_OPTIONS}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={SORT_OPTIONS}
      />

      {visibleOrders.length === 0 ? (
        <Card className="rounded-2xl border border-sand-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-ocean-900/70">No orders match your search or filter.</p>
        </Card>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {visibleOrders.map((order) => {
              const badge = getOrderStatusBadge(order.status);
              const payBadge = getPaymentStatusBadge(order.paymentStatus);
              return (
                <Card
                  key={order.id}
                  className="rounded-2xl border border-sand-200 bg-white shadow-sm"
                >
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-extrabold text-ocean-950">
                            {order.orderCode}
                          </span>
                          <Badge variant={badge.variant}>{badge.label}</Badge>
                          {order.paymentMethod !== 'cod' && (
                            <Badge variant={payBadge.variant}>{payBadge.label}</Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-semibold text-ocean-900">
                          {order.customerName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-extrabold text-ocean-950">
                          {formatPkr(order.totalPkr)}
                        </p>
                        <p className="text-[11px] text-ocean-600">
                          {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ocean-900/70">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-ocean-600" />
                        {order.zoneName}
                      </span>
                      <a
                        href={`tel:${order.customerPhone}`}
                        className="inline-flex items-center gap-1 font-medium text-ocean-800"
                      >
                        <Phone className="h-3 w-3" />
                        {order.customerPhone}
                      </a>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                      className="w-full"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Manage Order
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
            <Table containerClassName="max-h-[388px] overflow-y-auto">
              <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
                <TableRow className="border-sand-200 hover:bg-transparent">
                  <TableHead className="px-4 text-xs font-bold text-ocean-900">Order</TableHead>
                  <TableHead className="text-xs font-bold text-ocean-900">Customer &amp; Zone</TableHead>
                  <TableHead className="text-xs font-bold text-ocean-900">Items</TableHead>
                  <TableHead className="text-xs font-bold text-ocean-900">Total</TableHead>
                  <TableHead className="text-xs font-bold text-ocean-900">Payment</TableHead>
                  <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
                  <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
                    Action
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleOrders.map((order) => {
                  const badge = getOrderStatusBadge(order.status);
                  const payBadge = getPaymentStatusBadge(order.paymentStatus);
                  return (
                    <TableRow key={order.id} className="border-sand-100">
                      <TableCell className="px-4 font-bold text-ocean-950">
                        <div>{order.orderCode}</div>
                        <div className="text-[11px] font-normal text-ocean-600">
                          {order.paymentMethod.replaceAll('_', ' ').toUpperCase()}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-ocean-900">
                        <div className="font-semibold">{order.customerName}</div>
                        <div className="text-ocean-900/65">
                          {order.zoneName} · {order.customerPhone}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-ocean-900/80">
                        {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                      </TableCell>
                      <TableCell className="font-bold text-ocean-950">
                        {formatPkr(order.totalPkr)}
                      </TableCell>
                      <TableCell>
                        {order.paymentMethod === 'cod' ? (
                          <Badge variant="sand">COD</Badge>
                        ) : (
                          <Badge variant={payBadge.variant}>{payBadge.label}</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </TableCell>
                      <TableCell className="px-4 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedOrder(order)}
                        >
                          Manage
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </>
      )}

      <OrderDetailDialog
        order={selectedOrder}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      />
    </div>
  );
}
