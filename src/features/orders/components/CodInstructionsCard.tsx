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
    <div className="overflow-hidden rounded-2xl border border-ocean-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-ocean-100 bg-ocean-50/70 px-4 py-3.5 sm:px-5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ocean-100 text-ocean-800">
          <Banknote className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-ocean-700">
            {methodLabel}
          </p>
          <p className="text-sm font-extrabold text-ocean-950">
            {t.orderConfirmation.codHeading}
          </p>
        </div>
      </div>

      <p className="px-4 py-3 text-xs leading-relaxed text-ocean-900/80 sm:px-5">
        {t.orderConfirmation.codReadyNote}
      </p>

      <div className="flex items-center justify-between border-t border-sand-100 bg-sand-50/50 px-4 py-3 text-xs sm:px-5">
        <span className="text-ocean-900/65">{t.orderConfirmation.exactAmount}</span>
        <span className="text-sm font-extrabold text-ocean-950">
          {formatPkrLocalized(totalPkr, locale)}
        </span>
      </div>
    </div>
  );
}
