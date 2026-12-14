import { CustomerSignOutButton } from '@/features/auth/components/CustomerSignOutButton';
import type { Translations } from '@/lib/i18n/types';

interface MyOrdersHeaderProps {
  customerLabel: string;
  t: Translations;
}

export function MyOrdersHeader({ customerLabel, t }: MyOrdersHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div>
        <h1 className="text-2xl font-extrabold text-ocean-950 sm:text-3xl">
          {t.myOrders.title}
        </h1>
        <p className="mt-1 text-xs text-ocean-900/70 sm:text-sm">
          {t.myOrders.signedInAs} <span dir="ltr">{customerLabel}</span>
        </p>
      </div>
      <CustomerSignOutButton />
    </div>
  );
}
