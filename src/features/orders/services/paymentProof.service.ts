import { after } from 'next/server';
import type { User } from '@supabase/supabase-js';
import { getPaymentMethodBySlug } from '@/features/catalog/repositories/catalog.repository';
import { notifyCustomerOrderUpdate } from '@/features/notifications/services/orderNotifications.service';
import { canViewOrder } from '@/features/orders/lib/canViewOrder';
import {
  attachPaymentProofToOrder,
  getOrderForPaymentProof,
  savePaymentProofVerification,
} from '@/features/orders/repositories/order.repository';
import type { PaymentStatus } from '@/features/orders/types/order.types';
import { verifyPaymentReceiptImage } from '@/lib/ai/provider';
import { AppError, NotFoundError } from '@/lib/errors/appError';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const MAX_PAYMENT_PROOF_BYTES = 5 * 1024 * 1024;

export const PAYMENT_PROOF_MIME_EXTENSIONS = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
} as const;

export type AllowedPaymentProofMime = keyof typeof PAYMENT_PROOF_MIME_EXTENSIONS;

export function isAllowedPaymentProofMime(mime: string): mime is AllowedPaymentProofMime {
  return mime in PAYMENT_PROOF_MIME_EXTENSIONS;
}

export function matchesImageMagicBytes(
  buffer: ArrayBuffer,
  mimeType: AllowedPaymentProofMime
): boolean {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 12) return false;

  switch (mimeType) {
    case 'image/jpeg':
      return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case 'image/png':
      return (
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47
      );
    case 'image/webp':
      return (
        bytes[0] === 0x52 &&
        bytes[1] === 0x49 &&
        bytes[2] === 0x46 &&
        bytes[3] === 0x46 &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    case 'image/avif': {
      const box = String.fromCharCode(...bytes.subarray(4, 8));
      const brand = String.fromCharCode(...bytes.subarray(8, 12));
      return box === 'ftyp' && (brand === 'avif' || brand === 'avis');
    }
  }
}

export async function uploadAndVerifyPaymentProof({
  user,
  orderCode,
  file,
}: {
  user: User;
  orderCode: string;
  file: File;
}) {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    throw new AppError(
      'DATABASE_ERROR',
      'Payment proof uploads require Supabase configuration.',
      503
    );
  }

  if (!isAllowedPaymentProofMime(file.type)) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Only JPEG, PNG, WebP, or AVIF screenshots are allowed.',
      400
    );
  }

  if (file.size > MAX_PAYMENT_PROOF_BYTES) {
    throw new AppError('VALIDATION_ERROR', 'Screenshot must be 5 MB or smaller.', 400);
  }

  const buffer = await file.arrayBuffer();
  if (!matchesImageMagicBytes(buffer, file.type)) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Uploaded file does not match a valid image format.',
      400
    );
  }

  const order = await getOrderForPaymentProof(orderCode);
  if (!order || !canViewOrder(user, { userId: order.user_id })) {
    throw new NotFoundError('Order not found.');
  }

  if (order.status === 'cancelled') {
    throw new AppError(
      'VALIDATION_ERROR',
      'Cannot upload payment proof for a cancelled order.',
      400
    );
  }

  if (order.payment_method === 'cod') {
    throw new AppError(
      'VALIDATION_ERROR',
      'Cash on Delivery orders do not require payment proof.',
      400
    );
  }

  if (order.payment_status === 'paid' || order.payment_status === 'ai_verified') {
    throw new AppError(
      'VALIDATION_ERROR',
      'Payment for this order is already verified.',
      400
    );
  }

  const ext = PAYMENT_PROOF_MIME_EXTENSIONS[file.type];
  const filePath = `${order.order_code}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('payment-proofs')
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    throw new AppError(
      'DATABASE_ERROR',
      'Could not upload screenshot right now. Please try again.',
      500
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('payment-proofs').getPublicUrl(filePath);

  const initialPaymentStatus: PaymentStatus = 'proof_submitted';
  const initialAiNote = 'Screenshot uploaded. Awaiting harbor team check.';

  const attached = await attachPaymentProofToOrder({
    orderId: order.id,
    publicUrl,
    paymentStatus: initialPaymentStatus,
    aiNote: initialAiNote,
  });

  if (!attached) {
    throw new AppError(
      'DATABASE_ERROR',
      'Screenshot uploaded, but failed to attach to order.',
      500
    );
  }

  const mimeType = file.type;
  after(async () => {
    try {
      const method = await getPaymentMethodBySlug(order.payment_method);

      const aiResult = await verifyPaymentReceiptImage({
        imageBuffer: buffer,
        mimeType,
        expectedAmountPkr: order.total_pkr,
        methodLabel: method?.label ?? order.payment_method,
      });

      if (!aiResult) return;

      const nextPaymentStatus: 'ai_verified' | 'needs_review' =
        aiResult.isReceipt && aiResult.matchesExpected ? 'ai_verified' : 'needs_review';

      await savePaymentProofVerification({
        orderId: order.id,
        publicUrl,
        paymentStatus: nextPaymentStatus,
        aiNote: aiResult.summary,
      });

      await notifyCustomerOrderUpdate({
        userId: order.user_id,
        orderCode: order.order_code,
        title:
          nextPaymentStatus === 'ai_verified'
            ? `Payment Verified: ${order.order_code}`
            : `Receipt Under Review: ${order.order_code}`,
        body: aiResult.summary,
      });
    } catch (error) {
      console.error('Background payment receipt AI verification failed:', error);
    }
  });

  return {
    ok: true as const,
    paymentStatus: initialPaymentStatus,
    paymentProofUrl: publicUrl,
    paymentAiNote: initialAiNote,
  };
}
