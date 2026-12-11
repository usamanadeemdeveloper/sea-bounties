import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/database.types';
import { verifyPaymentReceiptImage } from '@/lib/ai/provider';

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function POST(request: Request) {
  const supabase = getAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: 'Payment proof uploads require Supabase configuration.' },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Invalid form upload.' }, { status: 400 });
  }

  const orderCode = String(formData.get('orderCode') ?? '').trim();
  const file = formData.get('file');

  if (!orderCode) {
    return NextResponse.json({ error: 'Order code is required.' }, { status: 400 });
  }

  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: 'Please select a receipt image.' }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: 'Only JPEG, PNG, WebP, or AVIF screenshots are allowed.' },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: 'Screenshot must be 5 MB or smaller.' },
      { status: 400 }
    );
  }

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id, order_code, total_pkr, payment_method, payment_status')
    .eq('order_code', orderCode)
    .maybeSingle();

  if (orderError || !order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  if (order.payment_status === 'paid') {
    return NextResponse.json(
      { error: 'Payment for this order is already confirmed.' },
      { status: 400 }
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
    return NextResponse.json(
      { error: 'Could not upload screenshot right now. Please try again.' },
      { status: 500 }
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
    return NextResponse.json(
      { error: 'Screenshot uploaded, but failed to attach to order.' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    paymentStatus: nextPaymentStatus,
    paymentProofUrl: publicUrl,
    paymentAiNote: aiNote,
  });
}
