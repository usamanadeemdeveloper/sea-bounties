-- 0008_pwa_push_and_customer_prefs.sql
-- PWA Web Push subscriptions, 48h cooldown logs, and SQL-first customer preference view

CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  customer_phone TEXT,
  favorite_species_ids UUID[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_active
  ON public.push_subscriptions (is_active)
  WHERE is_active = true;

CREATE TABLE IF NOT EXISTS public.notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES public.push_subscriptions(id) ON DELETE CASCADE,
  batch_id UUID REFERENCES public.daily_batches(id) ON DELETE SET NULL,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('low_stock', 'morning_catch')),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notification_logs_cooldown
  ON public.notification_logs (subscription_id, sent_at DESC);

-- RLS: Keep customer endpoints & phones private; allow public upsert via server route or authenticated admin
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notification_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can subscribe to push alerts" ON public.push_subscriptions;
CREATE POLICY "Public can subscribe to push alerts"
  ON public.push_subscriptions
  FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins manage push subscriptions" ON public.push_subscriptions;
CREATE POLICY "Admins manage push subscriptions"
  ON public.push_subscriptions
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admins manage notification logs" ON public.notification_logs;
CREATE POLICY "Admins manage notification logs"
  ON public.notification_logs
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- SQL-first aggregated customer preferences view (zero AI loops)
CREATE OR REPLACE VIEW public.customer_preferences_view AS
SELECT
  o.customer_phone,
  MAX(o.customer_name) AS customer_name,
  COUNT(DISTINCT o.id)::INTEGER AS order_count,
  MAX(o.created_at) AS last_ordered_at,
  (
    SELECT db.species_id
    FROM public.order_items oi2
    JOIN public.orders o2 ON o2.id = oi2.order_id
    JOIN public.daily_batches db ON db.id = oi2.batch_id
    WHERE o2.customer_phone = o.customer_phone
    GROUP BY db.species_id
    ORDER BY COUNT(*) DESC, MAX(o2.created_at) DESC
    LIMIT 1
  ) AS top_species_id,
  (
    SELECT oi2.species_name
    FROM public.order_items oi2
    JOIN public.orders o2 ON o2.id = oi2.order_id
    WHERE o2.customer_phone = o.customer_phone
    GROUP BY oi2.species_name
    ORDER BY COUNT(*) DESC, MAX(o2.created_at) DESC
    LIMIT 1
  ) AS top_species_name,
  (
    SELECT oi2.cut_label
    FROM public.order_items oi2
    JOIN public.orders o2 ON o2.id = oi2.order_id
    WHERE o2.customer_phone = o.customer_phone
    GROUP BY oi2.cut_label
    ORDER BY COUNT(*) DESC, MAX(o2.created_at) DESC
    LIMIT 1
  ) AS usual_cut_label
FROM public.orders o
WHERE o.status <> 'cancelled'
GROUP BY o.customer_phone;
