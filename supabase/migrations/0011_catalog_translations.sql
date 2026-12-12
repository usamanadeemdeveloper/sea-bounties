-- Hybrid DB-driven i18n: store per-locale translations directly on catalog & checkout entities
-- Structure: { "ur": { "name": "...", ... }, "roman": { "name": "...", ... } }

ALTER TABLE public.species
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.cut_options
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.delivery_zones
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.delivery_slots
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.payment_methods
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb;

-- Seed natural Urdu & Roman Urdu translations for core species
UPDATE public.species
SET translations = '{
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
WHERE slug = 'white-pomfret-karachi';

UPDATE public.species
SET translations = '{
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
WHERE slug = 'surmai-kingfish-karachi';

UPDATE public.species
SET translations = '{
  "ur": {
    "name": "ہیرا / دندیا (ریڈ اسنیپر)",
    "localName": "ہیرا / دندیا",
    "originWaters": "بحیرہ عرب — سونمیانی ساحل",
    "description": "کانٹے سے پکڑی گئی شوخ رنگ کی تازہ ہیرا مچھلی۔ بھوننے پر کرکری کھال اور اندر سے رس دار سفید گوشت۔",
    "tasteProfile": "کرکری کھال، ہلکا میٹھا اور کھلتا ہوا گوشت"
  },
  "roman": {
    "name": "Hira / Dandia (Red Snapper)",
    "localName": "Hira / Dandia",
    "originWaters": "Samandar — Sonmiani Sahil",
    "description": "Kante se pakri gayi taza hira machli. Fry ya roast karne par crisp skin aur andar se rasdar sufaid gosht.",
    "tasteProfile": "Crisp skin, halka meetha aur khulta hua gosht"
  }
}'::jsonb
WHERE slug = 'red-snapper-hira-karachi';

UPDATE public.species
SET translations = '{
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
WHERE slug = 'jumbo-tiger-prawns-karachi';

-- Categories
UPDATE public.categories
SET translations = '{
  "ur": { "name": "سالم اور سالن والی مچھلی", "description": "آپ کے آرڈر پر تازہ صفائی اور کٹائی کے ساتھ سالم مچھلی۔" },
  "roman": { "name": "Sabut aur Salan Wali Machli", "description": "Aap ke order par taza safai aur cutting ke sath sabut machli." }
}'::jsonb
WHERE slug = 'finfish';

UPDATE public.categories
SET translations = '{
  "ur": { "name": "اسٹیکس اور بون لیس فِلے", "description": "موٹے اسٹیکس اور بغیر کانٹے کے صاف فِلے۔" },
  "roman": { "name": "Steaks aur Boneless Fillets", "description": "Motay steaks aur bina kante ke saaf fillets." }
}'::jsonb
WHERE slug = 'steaks_fillets';

UPDATE public.categories
SET translations = '{
  "ur": { "name": "جھینگا اور شیل فش", "description": "کراچی کے تازہ سمندری جمبو جھینگے۔" },
  "roman": { "name": "Jhinga aur Shellfish", "description": "Karachi ke taza samandari jumbo jhingay." }
}'::jsonb
WHERE slug = 'shellfish';

-- Cut options
UPDATE public.cut_options
SET translations = '{
  "ur": { "label": "سالم صاف شدہ", "description": "چھلکے، آنتیں اور گلپھڑے صاف — فرائی یا بیک کرنے کے لیے بالکل تیار۔" },
  "roman": { "label": "Sabut Saaf Shuda", "description": "Chhilke aur andar se bilkul saaf — fry ya bake karne ke liye tayyar." }
}'::jsonb
WHERE slug = 'whole-cleaned';

UPDATE public.cut_options
SET translations = '{
  "ur": { "label": "روایتی سالن کٹ", "description": "کراچی مچھلی سالن اور مصالحے کے لیے برابر سائز کے ٹکڑے۔" },
  "roman": { "label": "Salan Cut (Karachi Style)", "description": "Karachi machli salan aur masalay ke liye barabar size ke tukray." }
}'::jsonb
WHERE slug = 'curry-cut';

UPDATE public.cut_options
SET translations = '{
  "ur": { "label": "درمیانی اسٹیکس", "description": "1 انچ موٹے ٹکڑے — توا فرائی یا گرِل کے لیے بہترین۔" },
  "roman": { "label": "Motay Steaks (1-inch)", "description": "1 inch motay tukray — tawa fry ya grill ke liye behtareen." }
}'::jsonb
WHERE slug = 'steaks';

UPDATE public.cut_options
SET translations = '{
  "ur": { "label": "بغیر کانٹے کے فِلے", "description": "ہاتھ سے تمام باریک کانٹے نکال کر تیار کیے گئے صاف فِلے۔" },
  "roman": { "label": "Bina Kante Ke Fillets", "description": "Haath se tamam bareek kantay nikaal kar tayyar kiye gaye saaf fillets." }
}'::jsonb
WHERE slug = 'boneless-fillets';

-- Delivery zones
UPDATE public.delivery_zones
SET translations = '{
  "ur": { "name": "ڈیفنس اور کلفٹن (تمام فیزز)", "estimatedWindow": "2–3 گھنٹے (ٹھنڈی وین)" },
  "roman": { "name": "DHA aur Clifton (All Phases)", "estimatedWindow": "2–3 ghantay (thandi van)" }
}'::jsonb
WHERE slug = 'dha-clifton';

UPDATE public.delivery_zones
SET translations = '{
  "ur": { "name": "پی ای سی ایچ ایس، بہادرآباد اور طارق روڈ", "estimatedWindow": "3–4 گھنٹے (ٹھنڈی وین)" },
  "roman": { "name": "PECHS, Bahadurabad aur Tariq Road", "estimatedWindow": "3–4 ghantay (thandi van)" }
}'::jsonb
WHERE slug = 'pechs-bahadurabad';

UPDATE public.delivery_zones
SET translations = '{
  "ur": { "name": "گلشنِ اقبال اور گلستانِ جوہر", "estimatedWindow": "3–4 گھنٹے (ٹھنڈی وین)" },
  "roman": { "name": "Gulshan-e-Iqbal aur Gulistan-e-Johar", "estimatedWindow": "3–4 ghantay (thandi van)" }
}'::jsonb
WHERE slug = 'gulshan-johar';

UPDATE public.delivery_zones
SET translations = '{
  "ur": { "name": "نارتھ ناظم آباد اور فیڈرل بی ایریا", "estimatedWindow": "4–5 گھنٹے (ٹھنڈی وین)" },
  "roman": { "name": "North Nazimabad aur Federal B Area", "estimatedWindow": "4–5 ghantay (thandi van)" }
}'::jsonb
WHERE slug = 'north-nazimabad';

-- Delivery slots
UPDATE public.delivery_slots
SET translations = '{
  "ur": { "label": "صبح (8:00 تا 12:00 بجے)" },
  "roman": { "label": "Subah (8:00 AM – 12:00 PM)" }
}'::jsonb
WHERE slug = 'morning_8_12';

UPDATE public.delivery_slots
SET translations = '{
  "ur": { "label": "شام (4:00 تا 8:00 بجے)" },
  "roman": { "label": "Shaam (4:00 PM – 8:00 PM)" }
}'::jsonb
WHERE slug = 'evening_4_8';

-- Payment methods
UPDATE public.payment_methods
SET translations = '{
  "ur": { "label": "کیش آن ڈیلیوری (COD)", "description": "ڈیلیوری کے وقت ٹھنڈی وین کے رائیڈر کو نقد ادائیگی کریں۔", "instructions": "جب ہمارا رائیڈر پہنچے تو مکمل نقد رقم تیار رکھیں۔" },
  "roman": { "label": "Cash on Delivery (COD)", "description": "Delivery ke waqt thandi van ke rider ko cash dein.", "instructions": "Jab hamara rider pohanche to mukammal cash tayyar rakhein." }
}'::jsonb
WHERE slug = 'cod';

UPDATE public.payment_methods
SET translations = '{
  "ur": { "label": "جاز کیش / ایزی پیسہ", "description": "ڈسپیچ سے پہلے فوری موبائل والٹ ٹرانسفر۔", "instructions": "نیچے دیے گئے نمبر پر مکمل رقم بھیجیں اور اسکرین شاٹ اپ لوڈ کریں۔" },
  "roman": { "label": "JazzCash / Easypaisa", "description": "Dispatch se pehle foran mobile wallet transfer.", "instructions": "Neeche diye gaye number par puri raqam bhejein aur screenshot upload karein." }
}'::jsonb
WHERE slug = 'jazzcash_easypaisa';

UPDATE public.payment_methods
SET translations = '{
  "ur": { "label": "بینک ٹرانسفر (IBFT / راست)", "description": "براہِ راست بینک یا راست ٹرانسفر۔", "instructions": "IBFT یا راست کے ذریعے رقم منتقل کر کے رسید اپ لوڈ کریں۔" },
  "roman": { "label": "Bank Transfer (IBFT / Raast)", "description": "Seedha bank ya Raast transfer.", "instructions": "IBFT ya Raast ke zariye raqam bhej kar receipt upload karein." }
}'::jsonb
WHERE slug = 'bank_transfer';
