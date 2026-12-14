import Link from 'next/link';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/card';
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
    <Card className="rounded-3xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="flex flex-col gap-5 p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ocean-100 text-ocean-800">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="ocean">{t.orderConfirmation.badge}</Badge>
              <span
                className="rounded-lg border border-sand-200 bg-sand-50 px-2.5 py-0.5 font-mono text-xs font-extrabold text-ocean-950"
                dir="ltr"
              >
                {orderCode}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold text-ocean-950 sm:text-3xl">
              {t.orderConfirmation.title}
            </h1>
            <p className="mt-1 text-xs text-ocean-900/75 sm:text-sm">
              {t.orderConfirmation.subtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-ocean-800 px-5 text-sm font-bold text-white transition-colors hover:bg-ocean-900"
          >
            <MessageCircle className="h-4 w-4" />
            {t.orderConfirmation.confirmWhatsApp}
          </a>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-sand-200 bg-sand-50 px-5 text-sm font-semibold text-ocean-950 transition-colors hover:bg-sand-100"
          >
            {t.orderConfirmation.backToStorefront}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
