-- seed.sql — Sample Karachi fresh-catch species, cuts, zones, and today's catch

INSERT INTO public.cut_options (slug, label, description, fee_per_kg_pkr, sort_order)
VALUES
  ('whole-cleaned', 'Whole Cleaned & Gutted', 'Scales removed, gutted, gills cleaned, ready for whole bake or fry.', 0, 1),
  ('curry-cut', 'Traditional Curry Cut', 'Uniform bone-in pieces ideal for Karachi fish salan and masala.', 100, 2),
  ('steaks', 'Center-Cut Steaks', 'Thick 1-inch cross-section steaks perfect for pan-sear or grill.', 150, 3),
  ('boneless-fillets', 'Boneless Fillets', 'Hand-trimmed fillets with pin bones removed.', 300, 4)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.species (slug, name, local_name, category, origin_waters, description, taste_profile, image_url, is_featured)
VALUES
  (
    'white-pomfret-karachi',
    'White Pomfret',
    'Sufaid Paplet',
    'finfish',
    'Arabian Sea — Churna & Mubarak Village',
    'Line-caught silver-white pomfret landed at dawn. Single central bone, delicate flaky meat, and zero fishy odor.',
    'Buttery, mild, sweet flesh',
    '/images/catch-placeholder.svg',
    true
  ),
  (
    'surmai-kingfish-karachi',
    'Karachi Surmai (Kingfish)',
    'Surmai',
    'steaks_fillets',
    'Arabian Sea — Deep Coast',
    'Firm, meaty king mackerel prized across Karachi for tawa fry and tandoori steaks. Holds shape in curries and grills.',
    'Rich, firm, steak-like texture',
    '/images/catch-placeholder.svg',
    true
  ),
  (
    'red-snapper-hira-karachi',
    'Red Snapper',
    'Hira / Dandia',
    'finfish',
    'Arabian Sea — Sonmiani Shelf',
    'Vibrant coral-skinned snapper caught on hook-and-line. Crisp skin when pan-roasted and juicy, sweet white flakes.',
    'Crisp skin, subtly sweet & flaky',
    '/images/catch-placeholder.svg',
    true
  ),
  (
    'jumbo-tiger-prawns-karachi',
    'Jumbo Tiger Prawns',
    'Jhinga (Jumbo)',
    'shellfish',
    'Indus Delta & Keti Bunder',
    'Wild-caught jumbo prawns deveined and chilled in food-grade ice immediately at the harbor.',
    'Snappy, sweet, briny coastal flavor',
    '/images/catch-placeholder.svg',
    true
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.species_cuts (species_id, cut_option_id)
SELECT s.id, c.id
FROM public.species s
CROSS JOIN public.cut_options c
WHERE (s.slug = 'white-pomfret-karachi' AND c.slug IN ('whole-cleaned', 'curry-cut'))
   OR (s.slug = 'surmai-kingfish-karachi' AND c.slug IN ('steaks', 'curry-cut', 'boneless-fillets'))
   OR (s.slug = 'red-snapper-hira-karachi' AND c.slug IN ('whole-cleaned', 'curry-cut', 'boneless-fillets'))
   OR (s.slug = 'jumbo-tiger-prawns-karachi' AND c.slug IN ('whole-cleaned'))
ON CONFLICT DO NOTHING;

INSERT INTO public.daily_batches (species_id, catch_date, harbor_source, boat_name, price_per_kg_pkr, total_grams, remaining_grams, min_order_grams, is_active)
SELECT s.id, CURRENT_DATE, 'Karachi Fish Harbour (Keamari)', 'Al-Bahar II', 3400, 25000, 18500, 500, true
FROM public.species s WHERE s.slug = 'white-pomfret-karachi';

INSERT INTO public.daily_batches (species_id, catch_date, harbor_source, boat_name, price_per_kg_pkr, total_grams, remaining_grams, min_order_grams, is_active)
SELECT s.id, CURRENT_DATE, 'Ibrahim Hyderi Jetty', 'Samandar Star', 2600, 40000, 32000, 500, true
FROM public.species s WHERE s.slug = 'surmai-kingfish-karachi';

INSERT INTO public.daily_batches (species_id, catch_date, harbor_source, boat_name, price_per_kg_pkr, total_grams, remaining_grams, min_order_grams, is_active)
SELECT s.id, CURRENT_DATE, 'Mubarak Village', 'Sindh Wave', 2200, 30000, 21000, 500, true
FROM public.species s WHERE s.slug = 'red-snapper-hira-karachi';

INSERT INTO public.daily_batches (species_id, catch_date, harbor_source, boat_name, price_per_kg_pkr, total_grams, remaining_grams, min_order_grams, is_active)
SELECT s.id, CURRENT_DATE, 'Keti Bunder Landing', 'Delta Queen', 2950, 20000, 14000, 500, true
FROM public.species s WHERE s.slug = 'jumbo-tiger-prawns-karachi';

INSERT INTO public.delivery_zones (slug, name, fee_pkr, free_above_pkr, estimated_window, is_active)
VALUES
  ('dha-clifton', 'DHA & Clifton (All Phases)', 250, 6000, '2–3 hrs chilled van', true),
  ('pechs-bahadurabad', 'PECHS, Bahadurabad & Tariq Road', 300, 6500, '3–4 hrs chilled van', true),
  ('gulshan-johar', 'Gulshan-e-Iqbal & Gulistan-e-Johar', 350, 7500, '3–4 hrs chilled van', true),
  ('north-nazimabad', 'North Nazimabad & Federal B Area', 400, 8000, '4–5 hrs chilled van', true),
  ('saddar-iichundrigar', 'Saddar, Civil Lines & I.I. Chundrigar', 250, 6000, '2–3 hrs chilled van', true)
ON CONFLICT (slug) DO NOTHING;
