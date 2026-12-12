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
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import type { PaymentMethodOption } from '@/features/catalog/types/catalog.types';
import type { PaymentStatus } from '@/features/orders/types/order.types';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { type ApiEndpointContract, HttpError, httpClient } from '@/lib/api/httpClient';
import { formatPkrLocalized, localizePaymentMethod } from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ImageLightbox } from '@/components/ui/ImageLightbox';
import { Skeleton } from '@/components/ui/skeleton';

interface PaymentProofUploadResponse {
  paymentStatus?: PaymentStatus;
  paymentProofUrl?: string;
  paymentAiNote?: string;
}

type PaymentProofUploadEndpoint = ApiEndpointContract<
  FormData,
  PaymentProofUploadResponse
>;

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
  const localizedMethod = localizePaymentMethod(paymentMethod, locale);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<PaymentStatus>(initialStatus);
  const [proofUrl, setProofUrl] = useState<string | null>(initialProofUrl);
  const [aiNote, setAiNote] = useState<string | null>(initialAiNote);
  const [isUploading, setIsUploading] = useState(false);
  const [copiedField, setCopiedField] = useState<'number' | 'amount' | null>(null);

  const badge = (() => {
    switch (status) {
      case 'paid':
        return { label: t.orderConfirmation.statusPaid, variant: 'ocean' as const };
      case 'ai_verified':
        return { label: t.orderConfirmation.statusAiVerified, variant: 'ocean' as const };
      case 'proof_submitted':
        return { label: t.orderConfirmation.statusProofSubmitted, variant: 'sand' as const };
      case 'needs_review':
        return { label: t.orderConfirmation.statusNeedsReview, variant: 'coral' as const };
      case 'unpaid':
      default:
        return { label: t.orderConfirmation.statusUnpaid, variant: 'sand' as const };
    }
  })();

  const copyValue = async (value: string, field: 'number' | 'amount', label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(`${t.orderConfirmation.copied}: ${label}`);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      toast.error('Could not copy to clipboard.');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const form = new FormData();
      form.append('orderCode', orderCode);
      form.append('file', file);

      const json = await httpClient.postForm<PaymentProofUploadEndpoint>(
        API_ENDPOINTS.orders.paymentProof,
        form
      );

      if (json.paymentStatus) setStatus(json.paymentStatus);
      if (json.paymentProofUrl) setProofUrl(json.paymentProofUrl);
      if (json.paymentAiNote) setAiNote(json.paymentAiNote);

      toast.success(
        json.paymentStatus === 'ai_verified'
          ? t.orderConfirmation.statusAiVerified
          : t.orderConfirmation.statusProofSubmitted
      );
    } catch (error) {
      const message =
        error instanceof HttpError
          ? error.message
          : 'Network error while uploading screenshot.';
      toast.error(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="mt-5 rounded-2xl border border-ocean-200 bg-ocean-50/40 p-4 text-start sm:p-5">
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
              <button
                type="button"
                onClick={() => copyValue(String(totalPkr), 'amount', t.orderConfirmation.exactAmount)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sand-200 bg-sand-50 px-2 py-1 text-[11px] font-semibold text-ocean-800 hover:bg-sand-100"
              >
                {copiedField === 'amount' ? (
                  <Check className="h-3 w-3 text-ocean-700" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {t.orderConfirmation.copy}
              </button>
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
              <button
                type="button"
                onClick={() =>
                  copyValue(
                    paymentMethod.accountNumber!,
                    'number',
                    t.orderConfirmation.accountOrIban
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sand-200 bg-sand-50 px-2 py-1 text-[11px] font-semibold text-ocean-800 hover:bg-sand-100"
              >
                {copiedField === 'number' ? (
                  <Check className="h-3 w-3 text-ocean-700" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {t.orderConfirmation.copy}
              </button>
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
                  alt={`Payment receipt for ${orderCode}`}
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

          {status !== 'paid' && (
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
