'use client';

import {
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  Loader2,
  ShieldAlert,
  UploadCloud,
} from 'lucide-react';
import { useMemo } from 'react';
import type { PaymentMethodOption } from '@/features/catalog/types/catalog.types';
import type { PaymentStatus } from '@/features/orders/types/order.types';
import { usePaymentProofUpload } from '../hooks/usePaymentProofUpload';
import { formatPkrLocalized, localizePaymentMethod } from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ImageLightbox } from '@/components/ui/ImageLightbox';
import { Skeleton } from '@/components/ui/skeleton';

interface PaymentInstructionsCardProps {
  orderCode: string;
  totalPkr: number;
  paymentMethod: PaymentMethodOption;
  initialStatus: PaymentStatus;
  initialProofUrl: string | null;
  initialAiNote: string | null;
}

export function PaymentInstructionsCard({
  orderCode,
  totalPkr,
  paymentMethod,
  initialStatus,
  initialProofUrl,
  initialAiNote,
}: PaymentInstructionsCardProps) {
  const { locale, t } = useLocale();
  const localizedMethod = useMemo(
    () => localizePaymentMethod(paymentMethod, locale),
    [paymentMethod, locale]
  );

  const {
    fileInputRef,
    status,
    proofUrl,
    aiNote,
    isUploading,
    copiedField,
    badge,
    canUploadProof,
    copyValue,
    handleFileChange,
  } = usePaymentProofUpload({
    orderCode,
    initialStatus,
    initialProofUrl,
    initialAiNote,
  });

  return (
    <div className="rounded-2xl border border-ocean-200 bg-ocean-50/40 p-4 text-start sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-ocean-700">
            {localizedMethod.label}
          </p>
          <p className="text-sm font-extrabold text-ocean-950">
            {t.orderConfirmation.transferHeading}
          </p>
        </div>
        <Badge variant={badge.variant}>{badge.label}</Badge>
      </div>

      {localizedMethod.instructions && (
        <p className="mt-2 text-xs text-ocean-900/75">{localizedMethod.instructions}</p>
      )}

      <div className="mt-3 space-y-2 rounded-xl border border-sand-200 bg-white p-3.5 text-xs">
        {totalPkr > 0 && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-ocean-900/65">{t.orderConfirmation.exactAmount}</span>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-ocean-950">
                {formatPkrLocalized(totalPkr, locale)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => copyValue(String(totalPkr), 'amount', t.orderConfirmation.exactAmount)}
                className="bg-sand-50 text-[11px] text-ocean-800"
              >
                {copiedField === 'amount' ? (
                  <Check className="h-3 w-3 text-ocean-700" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {t.orderConfirmation.copy}
              </Button>
            </div>
          </div>
        )}

        {paymentMethod.accountTitle && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-ocean-900/65">{t.orderConfirmation.accountTitle}</span>
            <span className="font-semibold text-ocean-950">{paymentMethod.accountTitle}</span>
          </div>
        )}

        {paymentMethod.accountNumber && (
          <div className="flex items-center justify-between gap-2">
            <span className="text-ocean-900/65">{t.orderConfirmation.accountOrIban}</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-ocean-950" dir="ltr">
                {paymentMethod.accountNumber}
              </span>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() =>
                  copyValue(
                    paymentMethod.accountNumber!,
                    'number',
                    t.orderConfirmation.accountOrIban
                  )
                }
                className="bg-sand-50 text-[11px] text-ocean-800"
              >
                {copiedField === 'number' ? (
                  <Check className="h-3 w-3 text-ocean-700" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {t.orderConfirmation.copy}
              </Button>
            </div>
          </div>
        )}
      </div>

      {isUploading ? (
        <div className="mt-3 space-y-2 rounded-xl border border-sand-200 bg-white p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-ocean-800">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t.orderConfirmation.uploadingAi}
          </div>
          <Skeleton className="h-3 w-4/5 rounded-full" />
        </div>
      ) : (
        <>
          {aiNote && (
            <div
              className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-xs ${
                status === 'ai_verified' || status === 'paid'
                  ? 'border-ocean-200 bg-ocean-100/50 text-ocean-900'
                  : 'border-sand-200 bg-white text-ocean-900/80'
              }`}
            >
              {status === 'ai_verified' || status === 'paid' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ocean-700" />
              ) : status === 'needs_review' ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-coral-600" />
              ) : (
                <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-ocean-600" />
              )}
              <span>{aiNote}</span>
            </div>
          )}

          {proofUrl && (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-sand-200 bg-white p-2.5">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg">
                <ImageLightbox
                  src={proofUrl}
                  alt={`${t.orderConfirmation.uploadedScreenshot} ${orderCode}`}
                  compact
                  sizes="56px"
                  className="h-14 w-14"
                />
              </div>
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-semibold text-ocean-950">
                  {t.orderConfirmation.uploadedScreenshot}
                </p>
                <p className="text-ocean-900/65">{t.orderConfirmation.tapToInspect}</p>
              </div>
            </div>
          )}

          {canUploadProof && (
            <div className="mt-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleFileChange}
                className="hidden"
              />
              <Button
                type="button"
                variant={proofUrl ? 'outline' : 'primary'}
                onClick={() => fileInputRef.current?.click()}
                className="w-full"
              >
                <UploadCloud className="h-4 w-4" />
                {proofUrl
                  ? t.orderConfirmation.replaceScreenshot
                  : t.orderConfirmation.uploadScreenshot}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
