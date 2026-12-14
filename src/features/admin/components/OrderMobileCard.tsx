import { MapPin, Phone, SlidersHorizontal } from "lucide-react";
import type { AdminOrderSummary } from "@/features/orders/types/order.types";
import {
  getOrderStatusBadge,
  getPaymentStatusBadge,
} from "@/features/orders/lib/orderStatus";
import { formatPkr } from "@/lib/formatters/currency";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";

interface OrderMobileCardProps {
  order: AdminOrderSummary;
  onManage: (order: AdminOrderSummary) => void;
}

export function OrderMobileCard({ order, onManage }: OrderMobileCardProps) {
  const statusBadge = getOrderStatusBadge(order.status);
  const paymentBadge = getPaymentStatusBadge(order.paymentStatus);
  const itemCount = order.items.length;

  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-extrabold tracking-tight text-ocean-950">
                {order.orderCode}
              </span>
              <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
              {order.paymentMethod !== "cod" && (
                <Badge variant={paymentBadge.variant}>
                  {paymentBadge.label}
                </Badge>
              )}
            </div>
            <p className="mt-1 truncate text-xs font-semibold text-ocean-900">
              {order.customerName}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-sm font-extrabold text-ocean-950">
              {formatPkr(order.totalPkr)}
            </p>
            <p className="text-xs text-ocean-600">
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-start gap-x-4 gap-y-1 text-xs text-ocean-900/70">
          <span className="inline-flex min-w-0 items-start gap-1 py-1.5">
            <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-ocean-600" />
            <span className="line-clamp-2">{order.zoneName}</span>
          </span>

          <a
            href={`tel:${order.customerPhone}`}
            className="inline-flex shrink-0 items-center gap-1 py-1.5 font-medium text-ocean-800 underline underline-offset-4"
          >
            <Phone className="h-3 w-3" />
            {order.customerPhone}
          </a>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => onManage(order)}
          className="h-11 w-full"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Manage Order
        </Button>
      </CardContent>
    </Card>
  );
}
