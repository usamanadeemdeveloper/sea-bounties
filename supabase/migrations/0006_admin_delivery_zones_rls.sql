-- 0006_admin_delivery_zones_rls.sql
-- Allow authenticated admins to create and manage Karachi delivery zones.

CREATE POLICY "Admins can manage delivery zones"
  ON public.delivery_zones FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
