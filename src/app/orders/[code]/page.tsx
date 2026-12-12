import Link from 'next/link';
import { CheckCircle2, MessageCircle, Snowflake } from 'lucide-react';
import { getActivePaymentMethods } from '@/features/catalog/repositories/catalog.repository';
import { getPublicOrderPaymentSummary } from '@/features/orders/repositories/order.repository';
import { buildWhatsAppOrderUrl } from '@/features/orders/services/order.service';
import { PaymentInstructionsCard } from '@/features/orders/components/PaymentInstructionsCard';
import { formatPkrLocalized, localizePaymentMethod } from '@/lib/i18n/catalogContent';
import { getServerTranslations } from '@/lib/i18n/server';
import { CatchAlertPrompt } from '@/features/notifications/components/CatchAlertPrompt';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

interface OrderConfirmationPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ total?: string }>;
}

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: OrderConfirmationPageProps) {
  const [{ code }, { total }] = await Promise.all([params, searchParams]);
  const [orderSummary, paymentMethods, { locale, t }] = await Promise.all([
    getPublicOrderPaymentSummary(code),
    getActivePaymentMethods(),
    getServerTranslations(),
  ]);

  const totalNumber = orderSummary?.totalPkr ?? (total ? Number(total) : undefined);
  const whatsappUrl = buildWhatsAppOrderUrl(code, totalNumber);

  const rawMatchedMethod = orderSummary
    ? paymentMethods.find((pm) => pm.slug === orderSummary.paymentMethod)
    : undefined;
  const matchedMethod = rawMatchedMethod
    ? localizePaymentMethod(rawMatchedMethod, locale)
    : undefined;

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 sm:py-16">
      <Card className="rounded-3xl border border-sand-200 bg-white shadow-sm">
        <CardContent className="p-6 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-ocean-100 text-ocean-800">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="mt-4 flex justify-center">
            <Badge variant="ocean">{t.orderConfirmation.badge}</Badge>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-ocean-950 sm:text-3xl">
            {t.orderConfirmation.title}
          </h1>
          <p className="mt-2 text-sm text-ocean-900/75">{t.orderConfirmation.subtitle}</p>

          <div className="mt-6 rounded-2xl border border-sand-200 bg-sand-50/70 p-4 text-start text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ocean-900/65">
                {t.orderConfirmation.orderReference}
              </span>
              <span className="font-extrabold text-ocean-950" dir="ltr">
                {code}
              </span>
            </div>
            {matchedMethod && (
              <>
                <Separator className="my-2.5 bg-sand-200/70" />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ocean-900/65">
                    {t.orderConfirmation.paymentMethod}
                  </span>
                  <span className="font-semibold text-ocean-950">{matchedMethod.label}</span>
                </div>
              </>
            )}
            {totalNumber && totalNumber > 0 ? (
              <>
                <Separator className="my-2.5 bg-sand-200/70" />
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ocean-900/65">
                    {t.orderConfirmation.totalPayable}
                  </span>
                  <span className="font-extrabold text-ocean-950">
                    {formatPkrLocalized(totalNumber, locale)}
                  </span>
                </div>
              </>
            ) : null}
            <Separator className="my-2.5 bg-sand-200/70" />
            <div className="flex items-center gap-2 text-xs text-ocean-800">
              <Snowflake className="h-4 w-4 shrink-0 text-ocean-600" />
              <span>{t.orderConfirmation.vacuumPacked}</span>
            </div>
          </div>

          {orderSummary && matchedMethod?.requiresProof && (
            <PaymentInstructionsCard
              orderCode={orderSummary.orderCode}
              totalPkr={orderSummary.totalPkr}
              paymentMethod={matchedMethod}
              initialStatus={orderSummary.paymentStatus}
              initialProofUrl={orderSummary.paymentProofUrl}
              initialAiNote={orderSummary.paymentAiNote}
            />
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-ocean-800 px-5 text-sm font-bold text-white transition-colors hover:bg-ocean-900"
            >
              <MessageCircle className="h-4 w-4" />
              {t.orderConfirmation.confirmWhatsApp}
            </a>
            <Link
              href="/"
              className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-sand-200 bg-sand-50 px-5 text-sm font-semibold text-ocean-950 transition-colors hover:bg-sand-100"
            >
              {t.orderConfirmation.backToStorefront}
            </Link>
          </div>

          <div className="mt-4 flex justify-center">
            <CatchAlertPrompt label={t.orderConfirmation.browserAlertsLabel} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
