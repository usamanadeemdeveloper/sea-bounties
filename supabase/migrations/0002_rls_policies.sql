-- 0002_rls_policies.sql
-- Row-Level Security: Public reads active catalog; orders go through SECURITY DEFINER RPC.

ALTER TABLE public.species ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cut_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.species_cuts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Public read access for storefront catalog & active Karachi delivery zones
CREATE POLICY "Public can read species"
  ON public.species FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public can read cut options"
  ON public.cut_options FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public can read species cuts"
  ON public.species_cuts FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Public can read active daily batches"
  ON public.daily_batches FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Public can read active delivery zones"
  ON public.delivery_zones FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Authenticated admin policies (service_role bypasses RLS automatically;
-- authenticated users with app_metadata.role = 'admin' can manage batches & orders)
CREATE POLICY "Admins can manage daily batches"
  ON public.daily_batches FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admins can read all orders"
  ON public.orders FOR SELECT
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admins can update orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admins can read order items"
  ON public.order_items FOR SELECT
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
