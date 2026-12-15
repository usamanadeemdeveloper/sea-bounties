import Link from 'next/link';
import { ArrowLeft, CheckCircle2, MessageCircle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import type { Translations } from '@/lib/i18n/types';

interface OrderConfirmationHeaderProps {
  orderCode: string;
  whatsappUrl: string;
  t: Translations;
}

export function OrderConfirmationHeader({
  orderCode,
  whatsappUrl,
  t,
}: OrderConfirmationHeaderProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg py-1 text-xs font-semibold text-ocean-800 transition-colors hover:text-ocean-950 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
          <span>{t.orderConfirmation.backToStorefront}</span>
        </Link>

        <span
          className="rounded-lg border border-sand-200 bg-white px-2.5 py-1 font-mono text-xs font-extrabold tracking-tight text-ocean-950 shadow-2xs"
          dir="ltr"
        >
          {orderCode}
        </span>
      </div>

      <div className="rounded-2xl border border-sand-200 bg-white p-4 shadow-sm sm:rounded-3xl sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ocean-100 text-ocean-800 sm:h-12 sm:w-12">
              <CheckCircle2 className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <Badge variant="ocean">{t.orderConfirmation.badge}</Badge>
              <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-ocean-950 sm:text-2xl">
                {t.orderConfirmation.title}
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-ocean-900/70 sm:text-sm">
                {t.orderConfirmation.subtitle}
              </p>
            </div>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-ocean-800 px-5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-ocean-900 lg:w-auto"
          >
            <MessageCircle className="h-4 w-4" />
            {t.orderConfirmation.confirmWhatsApp}
          </a>
        </div>
      </div>
    </div>
  );
}
