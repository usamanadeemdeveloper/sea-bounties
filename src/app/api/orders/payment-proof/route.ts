import { verifyPaymentReceiptImage } from '@/lib/ai/provider';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { apiErrorResponse, withApiHandler } from '@/lib/api/withApiHandler';
import { AppError, NotFoundError } from '@/lib/errors/appError';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type { Database } from '@/lib/supabase/database.types';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

export const POST = withApiHandler(API_ROUTE_POLICIES.paymentProof, async ({ req }) => {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return apiErrorResponse(
      'SERVICE_UNAVAILABLE',
      'Payment proof uploads require Supabase configuration.',
      503
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    throw new AppError('VALIDATION_ERROR', 'Invalid form upload.', 400);
  }

  const orderCode = String(formData.get('orderCode') ?? '').trim();
  const file = formData.get('file');

  if (!orderCode) {
    throw new AppError('VALIDATION_ERROR', 'Order code is required.', 400);
  }

  if (!(file instanceof File) || file.size === 0) {
    throw new AppError('VALIDATION_ERROR', 'Please select a receipt image.', 400);
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Only JPEG, PNG, WebP, or AVIF screenshots are allowed.',
      400
    );
  }

  if (file.size > MAX_BYTES) {
    throw new AppError(
      'VALIDATION_ERROR',
      'Screenshot must be 5 MB or smaller.',
      400
    );
  }

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id, order_code, total_pkr, payment_method, payment_status')
    .eq('order_code', orderCode)
    .maybeSingle();

  if (orderError || !order) {
    throw new NotFoundError('Order not found.');
  }

  if (order.payment_status === 'paid') {
    throw new AppError(
      'VALIDATION_ERROR',
      'Payment for this order is already confirmed.',
      400
    );
  }

  const buffer = await file.arrayBuffer();
  const ext = file.type.split('/')[1] || 'jpg';
  const filePath = `${order.order_code}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('payment-proofs')
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return apiErrorResponse(
      'STORAGE_ERROR',
      'Could not upload screenshot right now. Please try again.',
      500
    );
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('payment-proofs').getPublicUrl(filePath);

  const { data: methodRow } = await supabase
    .from('payment_methods')
    .select('label')
    .eq('slug', order.payment_method)
    .maybeSingle();

  const aiResult = await verifyPaymentReceiptImage({
    imageBuffer: buffer,
    mimeType: file.type,
    expectedAmountPkr: order.total_pkr,
    methodLabel: methodRow?.label ?? order.payment_method,
  });

  let nextPaymentStatus: Database['public']['Tables']['orders']['Row']['payment_status'] =
    'proof_submitted';
  let aiNote = 'Screenshot uploaded. Awaiting harbor team check.';

  if (aiResult) {
    aiNote = aiResult.summary;
    if (aiResult.isReceipt && aiResult.matchesExpected) {
      nextPaymentStatus = 'ai_verified';
    } else {
      nextPaymentStatus = 'needs_review';
    }
  }

  const { error: updateError } = await supabase
    .from('orders')
    .update({
      payment_proof_url: publicUrl,
      payment_status: nextPaymentStatus,
      payment_ai_note: aiNote,
    })
    .eq('id', order.id);

  if (updateError) {
    return apiErrorResponse(
      'DATABASE_ERROR',
      'Screenshot uploaded, but failed to attach to order.',
      500
    );
  }

  return {
    ok: true,
    paymentStatus: nextPaymentStatus,
    paymentProofUrl: publicUrl,
    paymentAiNote: aiNote,
  };
});
