import type { AppLocale, Translations } from '@/lib/i18n/types';
import type { LocalizedPaymentMethod, OrderSummary } from '../types/orderConfirmation.types';
import { CodInstructionsCard } from './CodInstructionsCard';
import { PaymentInstructionsCard } from './PaymentInstructionsCard';

interface OrderPaymentPanelProps {
  order: OrderSummary;
  paymentMethod?: LocalizedPaymentMethod;
  paymentMethodLabel: string;
  locale: AppLocale;
  t: Translations;
}

export function OrderPaymentPanel({
  order,
  paymentMethod,
  paymentMethodLabel,
  locale,
  t,
}: OrderPaymentPanelProps) {
  if (paymentMethod?.requiresProof) {
    return (
      <PaymentInstructionsCard
        orderCode={order.orderCode}
        totalPkr={order.totalPkr}
        paymentMethod={paymentMethod}
        initialStatus={order.paymentStatus}
        initialProofUrl={order.paymentProofUrl}
        initialAiNote={order.paymentAiNote}
      />
    );
  }

  return (
    <CodInstructionsCard
      methodLabel={paymentMethodLabel}
      totalPkr={order.totalPkr}
      locale={locale}
      t={t}
    />
  );
}
