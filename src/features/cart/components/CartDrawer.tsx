'use client';

import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { getCartItemKey } from '../services/cart.service';
import { CartItemRow } from './CartItemRow';
import { formatPkrLocalized } from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

export function CartDrawer() {
  const { items, subtotalPkr, isDrawerOpen, closeDrawer, updateWeight, removeItem } =
    useCart();
  const { locale, isRtl, t } = useLocale();

  return (
    <Sheet open={isDrawerOpen} onOpenChange={(open) => !open && closeDrawer()}>
      <SheetContent
        side={isRtl ? 'left' : 'right'}
        className="flex w-full flex-col bg-white p-0 sm:max-w-md"
      >
        <SheetHeader className="border-b border-sand-200 px-5 py-4 text-start">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-ocean-800" />
            <SheetTitle className="text-base font-bold text-ocean-950">
              {t.cart.yourBasket}
            </SheetTitle>
          </div>
          <SheetDescription className="text-xs text-ocean-900/65">
            {t.cart.basketSub}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm text-ocean-900/70">{t.cart.emptyBasket}</p>
            </div>
          ) : (
            items.map((item) => (
              <CartItemRow
                key={getCartItemKey(item.batchId, item.cutOptionId)}
                item={item}
                onUpdateWeight={updateWeight}
                onRemove={removeItem}
              />
            ))
          )}
        </div>

        {items.length > 0 && (
          <SheetFooter className="border-t border-sand-200 bg-sand-50 p-5">
            <div className="flex w-full items-center justify-between text-sm">
              <span className="text-ocean-900/75">{t.cart.subtotal}</span>
              <span className="text-lg font-bold text-ocean-950">
                {formatPkrLocalized(subtotalPkr, locale)}
              </span>
            </div>
            <p className="text-xs text-ocean-900/60">{t.cart.deliveryNote}</p>
            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="mt-2 flex w-full items-center justify-center rounded-xl bg-coral-500 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-coral-600"
            >
              {t.cart.proceedToCheckout}
            </Link>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
