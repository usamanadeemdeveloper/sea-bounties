-- 0016_species_category_check.sql
-- Allow dynamic category slugs beyond the initial 3 seeded categories.

ALTER TABLE public.species
  DROP CONSTRAINT IF EXISTS species_category_check;
