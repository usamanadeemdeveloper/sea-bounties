-- 0009_automated_payment_proofs.sql
-- Dynamic admin-managed payment methods, order payment proof tracking, and payment-proofs bucket

CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  requires_proof BOOLEAN NOT NULL DEFAULT false,
  account_title TEXT,
  account_number TEXT,
  instructions TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active payment methods" ON public.payment_methods;
CREATE POLICY "Public can view active payment methods"
  ON public.payment_methods
  FOR SELECT
  USING (is_active = true);

DROP POLICY IF EXISTS "Admins can manage payment methods" ON public.payment_methods;
CREATE POLICY "Admins can manage payment methods"
  ON public.payment_methods
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

INSERT INTO public.payment_methods (
  slug,
  label,
  description,
  requires_proof,
  account_title,
  account_number,
  instructions,
  sort_order,
  is_active
)
VALUES
  (
    'cod',
    'Cash on Delivery (COD)',
    'Pay cash to our chilled-van rider upon delivery.',
    false,
    NULL,
    NULL,
    'Keep exact cash ready when our rider arrives.',
    1,
    true
  ),
  (
    'jazzcash_easypaisa',
    'JazzCash / Easypaisa',
    'Instant mobile wallet transfer before dispatch.',
    true,
    'Sea Bounties Karachi',
    '0300-0000000',
    'Send the exact total to our mobile wallet and upload your screenshot below.',
    2,
    true
  ),
  (
    'bank_transfer',
    'Bank Transfer (IBFT / Raast)',
    'Direct bank IBFT or Raast transfer.',
    true,
    'Sea Bounties Karachi',
    'PK00MEZN0000000000000000',
    'Transfer via IBFT or Raast and upload your receipt screenshot below.',
    3,
    true
  )
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_payment_method_check;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS payment_status TEXT NOT NULL DEFAULT 'unpaid'
    CHECK (payment_status IN ('unpaid', 'proof_submitted', 'ai_verified', 'needs_review', 'paid')),
  ADD COLUMN IF NOT EXISTS payment_proof_url TEXT,
  ADD COLUMN IF NOT EXISTS payment_ai_note TEXT;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'payment-proofs',
  'payment-proofs',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view payment proofs" ON storage.objects;
CREATE POLICY "Public can view payment proofs"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'payment-proofs');

DROP POLICY IF EXISTS "Public can upload payment proofs" ON storage.objects;
CREATE POLICY "Public can upload payment proofs"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'payment-proofs');
