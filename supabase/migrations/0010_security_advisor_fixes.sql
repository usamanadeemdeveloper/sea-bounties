-- 0010_security_advisor_fixes.sql
-- Resolves Supabase Security Advisor findings across 0005, 0008, and 0009:
-- 1. Enable RLS on public.checkout_rate_limits (accessed only via SECURITY DEFINER RPC & secret key)
-- 2. Set security_invoker = true on public.customer_preferences_view
-- 3. Restrict admin RLS policies on push_subscriptions, notification_logs, and payment_methods
--    to authenticated users with app_metadata.role = 'admin'
-- 4. Replace permissive WITH CHECK (true) on push_subscriptions and remove unvalidated
--    public INSERT on storage.objects for payment-proofs (uploads go through /api/orders/payment-proof)

-- 1. Enable RLS on checkout_rate_limits (no public policies = server/RPC only)
ALTER TABLE public.checkout_rate_limits ENABLE ROW LEVEL SECURITY;

-- 2. Enforce caller's RLS on customer_preferences_view instead of view owner's permissions
ALTER VIEW public.customer_preferences_view SET (security_invoker = true);

-- 3. Tighten push_subscriptions policies
DROP POLICY IF EXISTS "Public can subscribe to push alerts" ON public.push_subscriptions;
CREATE POLICY "Public can subscribe to push alerts"
  ON public.push_subscriptions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(trim(endpoint)) > 0
    AND length(trim(p256dh)) > 0
    AND length(trim(auth)) > 0
  );

DROP POLICY IF EXISTS "Admins manage push subscriptions" ON public.push_subscriptions;
CREATE POLICY "Admins manage push subscriptions"
  ON public.push_subscriptions
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 4. Tighten notification_logs policy
DROP POLICY IF EXISTS "Admins manage notification logs" ON public.notification_logs;
CREATE POLICY "Admins manage notification logs"
  ON public.notification_logs
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 5. Tighten payment_methods admin policy
DROP POLICY IF EXISTS "Admins can manage payment methods" ON public.payment_methods;
CREATE POLICY "Admins can manage payment methods"
  ON public.payment_methods
  FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 6. Remove direct unauthenticated Storage INSERT on payment-proofs
--    (all uploads are validated and written server-side by /api/orders/payment-proof)
DROP POLICY IF EXISTS "Public can upload payment proofs" ON storage.objects;
