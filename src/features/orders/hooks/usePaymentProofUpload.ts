'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import type { PaymentStatus } from '@/features/orders/types/order.types';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { type ApiEndpointContract, HttpError, httpClient } from '@/lib/api/httpClient';
import { useLocale } from '@/lib/i18n/LocaleContext';

interface PaymentProofUploadResponse {
  paymentStatus?: PaymentStatus;
  paymentProofUrl?: string;
  paymentAiNote?: string;
}

type PaymentProofUploadEndpoint = ApiEndpointContract<
  FormData,
  PaymentProofUploadResponse
>;

interface UsePaymentProofUploadParams {
  orderCode: string;
  initialStatus: PaymentStatus;
  initialProofUrl: string | null;
  initialAiNote: string | null;
}

export function usePaymentProofUpload({
  orderCode,
  initialStatus,
  initialProofUrl,
  initialAiNote,
}: UsePaymentProofUploadParams) {
  const { t } = useLocale();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<PaymentStatus>(initialStatus);
  const [proofUrl, setProofUrl] = useState<string | null>(initialProofUrl);
  const [aiNote, setAiNote] = useState<string | null>(initialAiNote);
  const [prevInitialStatus, setPrevInitialStatus] = useState<PaymentStatus>(initialStatus);
  const [prevInitialProofUrl, setPrevInitialProofUrl] = useState<string | null>(initialProofUrl);
  const [prevInitialAiNote, setPrevInitialAiNote] = useState<string | null>(initialAiNote);
  const [isUploading, setIsUploading] = useState(false);
  const [copiedField, setCopiedField] = useState<'number' | 'amount' | null>(null);

  if (initialStatus !== prevInitialStatus) {
    setPrevInitialStatus(initialStatus);
    setStatus(initialStatus);
  }
  if (initialProofUrl !== prevInitialProofUrl) {
    setPrevInitialProofUrl(initialProofUrl);
    setProofUrl(initialProofUrl);
  }
  if (initialAiNote !== prevInitialAiNote) {
    setPrevInitialAiNote(initialAiNote);
    setAiNote(initialAiNote);
  }

  const badge = useMemo(() => {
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
  }, [status, t.orderConfirmation]);

  const copyValue = useCallback(
    async (value: string, field: 'number' | 'amount', label: string) => {
      try {
        await navigator.clipboard.writeText(value);
        setCopiedField(field);
        toast.success(`${t.orderConfirmation.copied}: ${label}`);
        setTimeout(() => setCopiedField(null), 1800);
      } catch {
        toast.error('Could not copy to clipboard.');
      }
    },
    [t.orderConfirmation.copied]
  );

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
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
    },
    [orderCode, t.orderConfirmation.statusAiVerified, t.orderConfirmation.statusProofSubmitted]
  );

  const canUploadProof = status !== 'paid' && status !== 'ai_verified';

  return {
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
  };
}
