'use client';

import type { PaymentMethodOption } from '@/features/catalog/types/catalog.types';
import { PaymentMethodMobileCard } from './PaymentMethodMobileCard';

interface PaymentMethodMobileListProps {
  paymentMethods: PaymentMethodOption[];
  onEdit: (method: PaymentMethodOption) => void;
}

export function PaymentMethodMobileList({
  paymentMethods,
  onEdit,
}: PaymentMethodMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {paymentMethods.map((pm) => (
        <PaymentMethodMobileCard key={pm.id} method={pm} onEdit={onEdit} />
      ))}
    </div>
  );
}
