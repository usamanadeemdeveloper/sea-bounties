-- seed.sql — Full database reset & clean Karachi fresh-catch seed (migrations 0001–0011)
-- Safe to run repeatedly: truncates all public tables first, then inserts fresh baseline data.

BEGIN;

TRUNCATE TABLE
  public.notification_logs,
  public.push_subscriptions,
  public.order_items,
  public.orders,
  public.daily_batches,
  public.species_cuts,
  public.species,
  public.categories,
  public.cut_options,
  public.delivery_zones,
  public.delivery_slots,
  public.payment_methods,
  public.store_settings,
  public.checkout_rate_limits,
  public.blocked_ips
RESTART IDENTITY CASCADE;

-- 1. Store Settings
INSERT INTO public.store_settings (id, hero_badge_text, harbor_notice, is_store_open)
VALUES (
  'default',
  'Landed Daily at Keamari & Ibrahim Hyderi',
  NULL,
  true
);

-- 2. Categories (with Urdu & Roman Urdu translations)
INSERT INTO public.categories (slug, name, description, sort_order, is_active, translations)
VALUES
  (
    'finfish',
    'Whole Finfish',
    'Line-caught whole fish cleaned & gutted to order.',
    1,
    true,
    '{
      "ur": { "name": "سالم اور سالن والی مچھلی", "description": "آپ کے آرڈر پر تازہ صفائی اور کٹائی کے ساتھ سالم مچھلی۔" },
      "roman": { "name": "Sabut aur Salan Wali Machli", "description": "Aap ke order par taza safai aur cutting ke sath sabut machli." }
    }'::jsonb
  ),
  (
    'steaks_fillets',
    'Steaks & Fillets',
    'Meaty center-cut steaks and boneless fillets.',
    2,
    true,
    '{
      "ur": { "name": "اسٹیکس اور بون لیس فِلے", "description": "موٹے اسٹیکس اور بغیر کانٹے کے صاف فِلے۔" },
      "roman": { "name": "Steaks aur Boneless Fillets", "description": "Motay steaks aur bina kante ke saaf fillets." }
    }'::jsonb
  ),
  (
    'shellfish',
    'Prawns & Shellfish',
    'Wild-caught Karachi jumbo prawns & coastal shellfish.',
    3,
    true,
    '{
      "ur": { "name": "جھینگا اور شیل فش", "description": "کراچی کے تازہ سمندری جمبو جھینگے۔" },
      "roman": { "name": "Jhinga aur Shellfish", "description": "Karachi ke taza samandari jumbo jhingay." }
    }'::jsonb
  );

-- 3. Cut & Cleaning Options
INSERT INTO public.cut_options (slug, label, description, fee_per_kg_pkr, sort_order, translations)
VALUES
  (
    'whole-cleaned',
    'Whole Cleaned & Gutted',
    'Scales removed, gutted, gills cleaned, ready for whole bake or fry.',
    0,
    1,
    '{
      "ur": { "label": "سالم صاف شدہ", "description": "چھلکے، آنتیں اور گلپھڑے صاف — فرائی یا بیک کرنے کے لیے بالکل تیار۔" },
      "roman": { "label": "Sabut Saaf Shuda", "description": "Chhilke aur andar se bilkul saaf — fry ya bake karne ke liye tayyar." }
    }'::jsonb
  ),
  (
    'curry-cut',
    'Traditional Curry Cut',
    'Uniform bone-in pieces ideal for Karachi fish salan and masala.',
    100,
    2,
    '{
      "ur": { "label": "روایتی سالن کٹ", "description": "کراچی مچھلی سالن اور مصالحے کے لیے برابر سائز کے ٹکڑے۔" },
      "roman": { "label": "Salan Cut (Karachi Style)", "description": "Karachi machli salan aur masalay ke liye barabar size ke tukray." }
    }'::jsonb
  ),
  (
    'steaks',
    'Center-Cut Steaks',
    'Thick 1-inch cross-section steaks perfect for pan-sear or grill.',
    150,
    3,
    '{
      "ur": { "label": "درمیانی اسٹیکس", "description": "1 انچ موٹے ٹکڑے — توا فرائی یا گرِل کے لیے بہترین۔" },
      "roman": { "label": "Motay Steaks (1-inch)", "description": "1 inch motay tukray — tawa fry ya grill ke liye behtareen." }
    }'::jsonb
  ),
  (
    'boneless-fillets',
    'Boneless Fillets',
    'Hand-trimmed fillets with pin bones removed.',
    300,
    4,
    '{
      "ur": { "label": "بغیر کانٹے کے فِلے", "description": "ہاتھ سے تمام باریک کانٹے نکال کر تیار کیے گئے صاف فِلے۔" },
      "roman": { "label": "Bina Kante Ke Fillets", "description": "Haath se tamam bareek kantay nikaal kar tayyar kiye gaye saaf fillets." }
    }'::jsonb
  );

-- 4. Delivery Slots
INSERT INTO public.delivery_slots (slug, label, sort_order, is_active, translations)
VALUES
  (
    'morning_8_12',
    'Morning (8:00 AM – 12:00 PM)',
    1,
    true,
    '{
      "ur": { "label": "صبح (8:00 تا 12:00 بجے)" },
      "roman": { "label": "Subah (8:00 AM – 12:00 PM)" }
    }'::jsonb
  ),
  (
    'evening_4_8',
    'Evening (4:00 PM – 8:00 PM)',
    2,
    true,
    '{
      "ur": { "label": "شام (4:00 تا 8:00 بجے)" },
      "roman": { "label": "Shaam (4:00 PM – 8:00 PM)" }
    }'::jsonb
  );

-- 5. Payment Methods
INSERT INTO public.payment_methods (
  slug, label, description, requires_proof, account_title, account_number, instructions, sort_order, is_active, translations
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
    true,
    '{
      "ur": { "label": "کیش آن ڈیلیوری (COD)", "description": "ڈیلیوری کے وقت ٹھنڈی وین کے رائیڈر کو نقد ادائیگی کریں۔", "instructions": "جب ہمارا رائیڈر پہنچے تو مکمل نقد رقم تیار رکھیں۔" },
      "roman": { "label": "Cash on Delivery (COD)", "description": "Delivery ke waqt thandi van ke rider ko cash dein.", "instructions": "Jab hamara rider pohanche to mukammal cash tayyar rakhein." }
    }'::jsonb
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
    true,
    '{
      "ur": { "label": "جاز کیش / ایزی پیسہ", "description": "ڈسپیچ سے پہلے فوری موبائل والٹ ٹرانسفر۔", "instructions": "نیچے دیے گئے نمبر پر مکمل رقم بھیجیں اور اسکرین شاٹ اپ لوڈ کریں۔" },
      "roman": { "label": "JazzCash / Easypaisa", "description": "Dispatch se pehle foran mobile wallet transfer.", "instructions": "Neeche diye gaye number par puri raqam bhejein aur screenshot upload karein." }
    }'::jsonb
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
    true,
    '{
      "ur": { "label": "بینک ٹرانسفر (IBFT / راست)", "description": "براہِ راست بینک یا راست ٹرانسفر۔", "instructions": "IBFT یا راست کے ذریعے رقم منتقل کر کے رسید اپ لوڈ کریں۔" },
      "roman": { "label": "Bank Transfer (IBFT / Raast)", "description": "Seedha bank ya Raast transfer.", "instructions": "IBFT ya Raast ke zariye raqam bhej kar receipt upload karein." }
    }'::jsonb
  );

-- 6. Karachi Delivery Zones
INSERT INTO public.delivery_zones (slug, name, fee_pkr, free_above_pkr, estimated_window, is_active, translations)
VALUES
  (
    'dha-clifton',
    'DHA & Clifton (All Phases)',
    250,
    6000,
    '2–3 hrs chilled van',
    true,
    '{
      "ur": { "name": "ڈیفنس اور کلفٹن (تمام فیزز)", "estimatedWindow": "2–3 گھنٹے (ٹھنڈی وین)" },
      "roman": { "name": "DHA aur Clifton (All Phases)", "estimatedWindow": "2–3 ghantay (thandi van)" }
    }'::jsonb
  ),
  (
    'pechs-bahadurabad',
    'PECHS, Bahadurabad & Tariq Road',
    300,
    6500,
    '3–4 hrs chilled van',
    true,
    '{
      "ur": { "name": "پی ای سی ایچ ایس، بہادرآباد اور طارق روڈ", "estimatedWindow": "3–4 گھنٹے (ٹھنڈی وین)" },
      "roman": { "name": "PECHS, Bahadurabad aur Tariq Road", "estimatedWindow": "3–4 ghantay (thandi van)" }
    }'::jsonb
  ),
  (
    'gulshan-johar',
    'Gulshan-e-Iqbal & Gulistan-e-Johar',
    350,
    7500,
    '3–4 hrs chilled van',
    true,
    '{
      "ur": { "name": "گلشنِ اقبال اور گلستانِ جوہر", "estimatedWindow": "3–4 گھنٹے (ٹھنڈی وین)" },
      "roman": { "name": "Gulshan-e-Iqbal aur Gulistan-e-Johar", "estimatedWindow": "3–4 ghantay (thandi van)" }
    }'::jsonb
  ),
  (
    'north-nazimabad',
    'North Nazimabad & Federal B Area',
    400,
    8000,
    '4–5 hrs chilled van',
    true,
    '{
      "ur": { "name": "نارتھ ناظم آباد اور فیڈرل بی ایریا", "estimatedWindow": "4–5 گھنٹے (ٹھنڈی وین)" },
      "roman": { "name": "North Nazimabad aur Federal B Area", "estimatedWindow": "4–5 ghantay (thandi van)" }
    }'::jsonb
  ),
  (
    'saddar-iichundrigar',
    'Saddar, Civil Lines & I.I. Chundrigar',
    250,
    6000,
    '2–3 hrs chilled van',
    true,
    '{
      "ur": { "name": "صدر، سول لائنز اور آئی آئی چندریگر روڈ", "estimatedWindow": "2–3 گھنٹے (ٹھنڈی وین)" },
      "roman": { "name": "Saddar, Civil Lines aur I.I. Chundrigar", "estimatedWindow": "2–3 ghantay (thandi van)" }
    }'::jsonb
  );

-- 7. Species (linked to categories.id + full translations)
INSERT INTO public.species (
  slug, name, local_name, category, category_id, origin_waters, description, taste_profile, image_url, is_featured, translations
)
VALUES
  (
    'white-pomfret-karachi',
    'White Pomfret',
    'Sufaid Paplet',
    'finfish',
    (SELECT id FROM public.categories WHERE slug = 'finfish'),
    'Arabian Sea — Churna & Mubarak Village',
    'Line-caught silver-white pomfret landed at dawn. Single central bone, delicate flaky meat, and zero fishy odor.',
    'Buttery, mild, sweet flesh',
    '/images/catch-placeholder.svg',
    true,
    '{
      "ur": {
        "name": "سفید پاپلیٹ",
        "localName": "سفید پاپلیٹ",
        "originWaters": "بحیرہ عرب — چرنا اور مبارک ولیج",
        "description": "فجر کے وقت کشتی سے اتاری گئی تازہ سفید پاپلیٹ۔ درمیان میں صرف ایک کانٹا، نرم و ملائم گوشت اور بغیر کسی ناگوار بو کے۔",
        "tasteProfile": "مکھن جیسا نرم، ہلکا میٹھا اور لذیذ گوشت"
      },
      "roman": {
        "name": "Sufaid Paplet (White Pomfret)",
        "localName": "Sufaid Paplet",
        "originWaters": "Samandar — Churna aur Mubarak Village",
        "description": "Fajr ke waqt kashti se utari gayi taza sufaid paplet. Beech mein sirf aik kanta, narm gosht aur bilkul saaf zaiqa.",
        "tasteProfile": "Makhan jaisa narm, halka meetha aur lazeez gosht"
      }
    }'::jsonb
  ),
  (
    'surmai-kingfish-karachi',
    'Karachi Surmai (Kingfish)',
    'Surmai',
    'steaks_fillets',
    (SELECT id FROM public.categories WHERE slug = 'steaks_fillets'),
    'Arabian Sea — Deep Coast',
    'Firm, meaty king mackerel prized across Karachi for tawa fry and tandoori steaks. Holds shape in curries and grills.',
    'Rich, firm, steak-like texture',
    '/images/catch-placeholder.svg',
    true,
    '{
      "ur": {
        "name": "کراچی سرمئی (کنگ فش)",
        "localName": "سرمئی",
        "originWaters": "بحیرہ عرب — گہرا سمندر",
        "description": "کراچی میں توا فرائی اور تندوری اسٹیکس کے لیے سب سے پسندیدہ مضبوط گوشت والی سرمئی۔ سالن اور گرِل میں بھی ٹوٹتی نہیں۔",
        "tasteProfile": "بھرپور ذائقہ، مضبوط اور اسٹیک جیسا گوشت"
      },
      "roman": {
        "name": "Karachi Surmai (Kingfish)",
        "localName": "Surmai",
        "originWaters": "Samandar — Gehra Samandar",
        "description": "Karachi mein tawa fry aur tandoori steaks ke liye sab se pasandida mazboot gosht wali surmai. Salan aur grill mein bhi toot-ti nahi.",
        "tasteProfile": "Bharpoor zaiqa, mazboot aur steak jaisa gosht"
      }
    }'::jsonb
  ),
  (
    'red-snapper-hira-karachi',
    'Red Snapper',
    'Heera',
    'finfish',
    (SELECT id FROM public.categories WHERE slug = 'finfish'),
    'Arabian Sea — Sonmiani Shelf',
    'Vibrant coral-skinned snapper caught on hook-and-line. Crisp skin when pan-roasted and juicy, sweet white flakes.',
    'Crisp skin, subtly sweet & flaky',
    '/images/catch-placeholder.svg',
    true,
    '{
      "ur": {
        "name": "ہیرا (ریڈ اسنیپر)",
        "localName": "ہیرا",
        "originWaters": "بحیرہ عرب — سونمیانی ساحل",
        "description": "کانٹے سے پکڑی گئی شوخ رنگ کی تازہ ہیرا مچھلی۔ بھوننے پر کرکری کھال اور اندر سے رس دار سفید گوشت۔",
        "tasteProfile": "کرکری کھال، ہلکا میٹھا اور کھلتا ہوا گوشت"
      },
      "roman": {
        "name": "Heera (Red Snapper)",
        "localName": "Heera",
        "originWaters": "Samandar — Sonmiani Sahil",
        "description": "Kante se pakri gayi taza heera machli. Fry ya roast karne par crisp skin aur andar se rasdar sufaid gosht.",
        "tasteProfile": "Crisp skin, halka meetha aur khulta hua gosht"
      }
    }'::jsonb
  ),
  (
    'jumbo-tiger-prawns-karachi',
    'Jumbo Tiger Prawns',
    'Jhinga (Jumbo)',
    'shellfish',
    (SELECT id FROM public.categories WHERE slug = 'shellfish'),
    'Indus Delta & Keti Bunder',
    'Wild-caught jumbo prawns deveined and chilled in food-grade ice immediately at the harbor.',
    'Snappy, sweet, briny coastal flavor',
    '/images/catch-placeholder.svg',
    true,
    '{
      "ur": {
        "name": "جمبو ٹائیگر جھینگا",
        "localName": "جمبو جھینگا",
        "originWaters": "انڈس ڈیلٹا اور کیٹی بندر",
        "description": "بندرگاہ پر فوراً صاف کر کے فوڈ گریڈ برف میں ٹھنڈے کیے گئے تازہ سمندری جمبو جھینگے۔",
        "tasteProfile": "تازہ، ہلکا میٹھا اور کرکرا سمندری ذائقہ"
      },
      "roman": {
        "name": "Jumbo Tiger Jhinga (Prawns)",
        "localName": "Jumbo Jhinga",
        "originWaters": "Indus Delta aur Keti Bunder",
        "description": "Bandar-gah par foran saaf kar ke food-grade barf mein thanday kiye gaye taza samandari jumbo jhingay.",
        "tasteProfile": "Taza, halka meetha aur karara samandari zaiqa"
      }
    }'::jsonb
  );

-- 8. Allowed Cuts per Species
INSERT INTO public.species_cuts (species_id, cut_option_id)
SELECT s.id, c.id
FROM public.species s
CROSS JOIN public.cut_options c
WHERE (s.slug = 'white-pomfret-karachi' AND c.slug IN ('whole-cleaned', 'curry-cut'))
   OR (s.slug = 'surmai-kingfish-karachi' AND c.slug IN ('steaks', 'curry-cut', 'boneless-fillets'))
   OR (s.slug = 'red-snapper-hira-karachi' AND c.slug IN ('whole-cleaned', 'curry-cut', 'boneless-fillets'))
   OR (s.slug = 'jumbo-tiger-prawns-karachi' AND c.slug IN ('whole-cleaned'));

-- 9. Today's Morning Catch Batches
INSERT INTO public.daily_batches (
  species_id, catch_date, harbor_source, boat_name, price_per_kg_pkr, total_grams, remaining_grams, min_order_grams, is_active
)
SELECT s.id, CURRENT_DATE, 'Karachi Fish Harbour (Keamari)', 'Al-Bahar II', 3400, 25000, 18500, 500, true
FROM public.species s WHERE s.slug = 'white-pomfret-karachi';

INSERT INTO public.daily_batches (
  species_id, catch_date, harbor_source, boat_name, price_per_kg_pkr, total_grams, remaining_grams, min_order_grams, is_active
)
SELECT s.id, CURRENT_DATE, 'Ibrahim Hyderi Jetty', 'Samandar Star', 2600, 40000, 32000, 500, true
FROM public.species s WHERE s.slug = 'surmai-kingfish-karachi';

INSERT INTO public.daily_batches (
  species_id, catch_date, harbor_source, boat_name, price_per_kg_pkr, total_grams, remaining_grams, min_order_grams, is_active
)
SELECT s.id, CURRENT_DATE, 'Mubarak Village', 'Sindh Wave', 2200, 30000, 21000, 500, true
FROM public.species s WHERE s.slug = 'red-snapper-hira-karachi';

INSERT INTO public.daily_batches (
  species_id, catch_date, harbor_source, boat_name, price_per_kg_pkr, total_grams, remaining_grams, min_order_grams, is_active
)
SELECT s.id, CURRENT_DATE, 'Keti Bunder Landing', 'Delta Queen', 2950, 20000, 14000, 500, true
FROM public.species s WHERE s.slug = 'jumbo-tiger-prawns-karachi';

COMMIT;
