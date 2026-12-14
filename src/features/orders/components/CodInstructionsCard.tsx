import { Banknote } from 'lucide-react';
import { formatPkrLocalized } from '@/lib/i18n/catalogContent';
import type { AppLocale, Translations } from '@/lib/i18n/types';

interface CodInstructionsCardProps {
  methodLabel: string;
  totalPkr: number;
  locale: AppLocale;
  t: Translations;
}

export function CodInstructionsCard({
  methodLabel,
  totalPkr,
  locale,
  t,
}: CodInstructionsCardProps) {
  return (
    <div className="rounded-2xl border border-ocean-200 bg-ocean-50/40 p-5">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ocean-100 text-ocean-800">
          <Banknote className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ocean-700">
            {methodLabel}
          </p>
          <p className="text-sm font-extrabold text-ocean-950">
            {t.orderConfirmation.codHeading}
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-ocean-900/80">
        {t.orderConfirmation.codReadyNote}
      </p>
      <div className="mt-4 flex items-center justify-between rounded-xl border border-sand-200 bg-white px-3.5 py-2.5 text-xs">
        <span className="text-ocean-900/65">{t.orderConfirmation.exactAmount}</span>
        <span className="text-sm font-extrabold text-ocean-950">
          {formatPkrLocalized(totalPkr, locale)}
        </span>
      </div>
    </div>
  );
}
