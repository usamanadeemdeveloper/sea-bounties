'use client';

import { MapPin, Phone, ShieldCheck, Truck } from 'lucide-react';
import {
  getOrderStatusBadge,
  getPaymentStatusBadge,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
} from "@/features/orders/lib/orderStatus";
import type { AdminOrderSummary } from "@/features/orders/types/order.types";
import { useOrderStatusForm } from '../hooks/useOrderStatusForm';
import { formatPkr } from '@/lib/formatters/currency';
import { formatWeight } from '@/lib/formatters/weight';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ImageLightbox } from '@/components/ui/ImageLightbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { ADMIN_PRIMARY_BTN_CLASS } from './AdminFormDialog';

interface OrderDetailDialogProps {
  order: AdminOrderSummary | null;
  onOpenChange: (open: boolean) => void;
}

export function OrderDetailDialog({
  order,
  onOpenChange,
}: OrderDetailDialogProps) {
  const { state, formAction, isPending } = useOrderStatusForm(() =>
    onOpenChange(false),
  );
  const orderBadge = order ? getOrderStatusBadge(order.status) : null;
  const paymentBadge = order
    ? getPaymentStatusBadge(order.paymentStatus)
    : null;

  return (
    <Dialog open={order !== null} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white p-0 sm:max-w-lg">
        {order && (
          <>
            <DialogHeader className="shrink-0 px-5 pt-5">
              <div className="flex flex-wrap items-center gap-2 pr-6">
                <DialogTitle className="text-lg font-extrabold text-ocean-950">
                  {order.orderCode}
                </DialogTitle>
                {orderBadge && (
                  <Badge variant={orderBadge.variant}>{orderBadge.label}</Badge>
                )}
                {paymentBadge && (
                  <Badge variant={paymentBadge.variant}>
                    {paymentBadge.label}
                  </Badge>
                )}
              </div>
              <DialogDescription className="text-xs text-ocean-900/70">
                {order.paymentMethod.replaceAll("_", " ").toUpperCase()} · Total{" "}
                <strong className="text-ocean-950">
                  {formatPkr(order.totalPkr)}
                </strong>
              </DialogDescription>
            </DialogHeader>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
              {/* Customer & Delivery Info */}
              <div className="space-y-2 rounded-xl border border-sand-200 bg-sand-50/70 p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-ocean-950">
                    {order.customerName}
                  </span>
                  <a
                    href={`tel:${order.customerPhone}`}
                    className="inline-flex items-center gap-1 font-semibold text-ocean-800 hover:underline"
                  >
                    <Phone className="h-3 w-3" />
                    {order.customerPhone}
                  </a>
                </div>
                <p className="flex items-start gap-1.5 text-ocean-900/80">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ocean-600" />
                  <span>
                    <strong className="text-ocean-950">{order.zoneName}</strong>{" "}
                    — {order.deliveryAddress}
                  </span>
                </p>
                <p className="flex items-center gap-1.5 text-ocean-900/75">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
                  <span>Slot: {order.deliverySlot}</span>
                </p>
              </div>

              {/* Payment Proof & AI Check */}
              {(order.paymentProofUrl || order.paymentAiNote) && (
                <div className="space-y-2.5 rounded-xl border border-ocean-200 bg-ocean-50/40 p-3.5 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-ocean-950">
                    <ShieldCheck className="h-3.5 w-3.5 text-ocean-700" />
                    Payment Receipt Verification
                  </p>
                  {order.paymentAiNote && (
                    <p className="text-ocean-900/80">{order.paymentAiNote}</p>
                  )}
                  {order.paymentProofUrl && (
                    <div className="flex items-center gap-3 rounded-xl border border-sand-200 bg-white p-2">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                        <ImageLightbox
                          src={order.paymentProofUrl}
                          alt={`Payment receipt for ${order.orderCode}`}
                          compact
                          sizes="56px"
                          className="h-14 w-14"
                        />
                      </div>
                      <span className="text-[11px] font-medium text-ocean-900/70">
                        Tap thumbnail to inspect full-screen receipt
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Order Items */}
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-ocean-900/65">
                  Catch Items ({order.items.length})
                </p>
                <div className="divide-y divide-sand-100 rounded-xl border border-sand-200 bg-white">
                  {order.items.map((item, idx) => (
                    <div
                      key={`${order.id}-item-${idx}`}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-ocean-950">
                          {item.speciesName}
                        </p>
                        <p className="text-ocean-900/65">
                          {item.cutLabel} · {formatWeight(item.weightGrams)}
                        </p>
                      </div>
                      <span className="font-bold text-ocean-950">
                        {formatPkr(item.lineTotalPkr)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator className="bg-sand-100" />

              {/* Status Update Form */}
              <form id={`order-update-${order.id}`} key={order.id} action={formAction} className="space-y-4">
                <input type="hidden" name="orderId" value={order.id} />

                {state.status === "error" && state.message && (
                  <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                    {state.message}
                  </p>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-ocean-900">
                      Dispatch Status
                    </Label>
                    <Select
                      name="status"
                      defaultValue={order.status}
                      items={ORDER_STATUS_OPTIONS}
                    >
                      <SelectTrigger className="h-11 w-full rounded-xl border-sand-200 bg-white text-base font-semibold text-ocean-950 sm:h-10 sm:text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ORDER_STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            {s.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-ocean-900">
                      Payment Status
                    </Label>
                    <Select
                      name="paymentStatus"
                      defaultValue={order.paymentStatus}
                      items={PAYMENT_STATUS_OPTIONS}
                    >
                      <SelectTrigger className="h-11 w-full rounded-xl border-sand-200 bg-white text-base font-semibold text-ocean-950 sm:h-10 sm:text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_STATUS_OPTIONS.map((ps) => (
                          <SelectItem key={ps.value} value={ps.value}>
                            {ps.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </form>
            </div>

            <DialogFooter className="m-0! shrink-0 flex-col! justify-end! gap-2! border-t border-sand-200 bg-sand-50/95 p-5! pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:flex-row!">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className={ADMIN_PRIMARY_BTN_CLASS}
              >
                Close
              </Button>
              <Button
                type="submit"
                form={`order-update-${order.id}`}
                disabled={isPending}
                className={ADMIN_PRIMARY_BTN_CLASS}
              >
                {isPending ? 'Updating...' : 'Save Order Update'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
