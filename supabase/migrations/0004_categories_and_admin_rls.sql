-- 0004_categories_and_admin_rls.sql
-- Adds dynamic categories table and full admin RLS policies for catalog management.

CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.categories (slug, name, description, sort_order, is_active)
VALUES
  ('finfish', 'Whole Finfish', 'Line-caught whole fish cleaned & gutted to order.', 1, true),
  ('steaks_fillets', 'Steaks & Fillets', 'Meaty center-cut steaks and boneless fillets.', 2, true),
  ('shellfish', 'Prawns & Shellfish', 'Wild-caught Karachi jumbo prawns & coastal shellfish.', 3, true)
ON CONFLICT (slug) DO NOTHING;

ALTER TABLE public.species
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.categories(id) ON DELETE RESTRICT;

UPDATE public.species s
   SET category_id = c.id
  FROM public.categories c
 WHERE s.category = c.slug
   AND s.category_id IS NULL;

CREATE INDEX IF NOT EXISTS idx_species_category_id
  ON public.species (category_id);

-- RLS for categories and admin catalog mutations
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage categories"
  ON public.categories FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admins can manage species"
  ON public.species FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admins can manage species cuts"
  ON public.species_cuts FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Admins can manage cut options"
  ON public.cut_options FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
