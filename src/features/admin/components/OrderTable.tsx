'use client';

import type { AdminOrderSummary } from '@/features/orders/types/order.types';
import { getOrderStatusBadge, getPaymentStatusBadge } from '@/features/orders/lib/orderStatus';
import { formatPkr } from '@/lib/formatters/currency';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface OrderTableProps {
  orders: AdminOrderSummary[];
  onManage: (order: AdminOrderSummary) => void;
}

export function OrderTable({ orders, onManage }: OrderTableProps) {
  return (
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
          {orders.map((order) => {
            const badge = getOrderStatusBadge(order.status);
            const payBadge = getPaymentStatusBadge(order.paymentStatus);
            return (
              <TableRow key={order.id} className="border-sand-100">
                <TableCell className="px-4 font-bold text-ocean-950">
                  <div>{order.orderCode}</div>
                  <div className="text-[11px] font-normal text-ocean-600">
                    {order.paymentMethod.replaceAll("_", " ").toUpperCase()}
                  </div>
                </TableCell>
                <TableCell className="max-w-50 text-xs text-ocean-900">
                  <div className="truncate font-semibold">
                    {order.customerName}
                  </div>
                  <div
                    className="truncate text-ocean-900/65"
                    title={order.zoneName}
                  >
                    {order.zoneName}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-ocean-900/80">
                  {order.items.length}{" "}
                  {order.items.length === 1 ? "item" : "items"}
                </TableCell>
                <TableCell className="font-bold text-ocean-950">
                  {formatPkr(order.totalPkr)}
                </TableCell>
                <TableCell>
                  {order.paymentMethod === "cod" ? (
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
                    onClick={() => onManage(order)}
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
  );
}
