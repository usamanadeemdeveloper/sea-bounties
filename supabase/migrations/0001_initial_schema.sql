-- 0001_initial_schema.sql
-- High-concurrency relational schema for Sea Bounties (Karachi Fresh Catch)

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Fish Species (Evergreen SEO catalog entity)
CREATE TABLE IF NOT EXISTS public.species (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  local_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('finfish', 'shellfish', 'steaks_fillets')),
  origin_waters TEXT NOT NULL DEFAULT 'Arabian Sea (Karachi Coast)',
  description TEXT NOT NULL,
  taste_profile TEXT NOT NULL,
  image_url TEXT NOT NULL,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Cut & Cleaning Options (Normalized so pricing & yield rules live in one place)
CREATE TABLE IF NOT EXISTS public.cut_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  description TEXT NOT NULL,
  fee_per_kg_pkr INTEGER NOT NULL DEFAULT 0 CHECK (fee_per_kg_pkr >= 0),
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 3. Allowed Cuts per Species (Many-to-Many)
CREATE TABLE IF NOT EXISTS public.species_cuts (
  species_id UUID NOT NULL REFERENCES public.species(id) ON DELETE CASCADE,
  cut_option_id UUID NOT NULL REFERENCES public.cut_options(id) ON DELETE CASCADE,
  PRIMARY KEY (species_id, cut_option_id)
);

-- 4. Daily Catch Batches (Inventory & daily harbor pricing)
-- Integer grams prevent floating-point drift; CHECK guarantees stock never goes negative.
CREATE TABLE IF NOT EXISTS public.daily_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  species_id UUID NOT NULL REFERENCES public.species(id) ON DELETE RESTRICT,
  catch_date DATE NOT NULL DEFAULT CURRENT_DATE,
  harbor_source TEXT NOT NULL DEFAULT 'Karachi Fish Harbour (Keamari)',
  boat_name TEXT,
  price_per_kg_pkr INTEGER NOT NULL CHECK (price_per_kg_pkr > 0),
  total_grams INTEGER NOT NULL CHECK (total_grams > 0),
  remaining_grams INTEGER NOT NULL CHECK (remaining_grams >= 0 AND remaining_grams <= total_grams),
  min_order_grams INTEGER NOT NULL DEFAULT 500 CHECK (min_order_grams >= 250),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_daily_batches_active_date
  ON public.daily_batches (is_active, catch_date DESC, remaining_grams)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_daily_batches_species_id
  ON public.daily_batches (species_id);

-- 5. Karachi Delivery Zones
CREATE TABLE IF NOT EXISTS public.delivery_zones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  fee_pkr INTEGER NOT NULL CHECK (fee_pkr >= 0),
  free_above_pkr INTEGER CHECK (free_above_pkr IS NULL OR free_above_pkr > 0),
  estimated_window TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- 6. Orders (Idempotent checkout + server-computed totals)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT NOT NULL UNIQUE,
  idempotency_key UUID NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_zone_id UUID NOT NULL REFERENCES public.delivery_zones(id) ON DELETE RESTRICT,
  delivery_address TEXT NOT NULL,
  delivery_slot TEXT NOT NULL CHECK (delivery_slot IN ('morning_8_12', 'evening_4_8')),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('cod', 'bank_transfer', 'jazzcash_easypaisa')),
  notes TEXT,
  subtotal_pkr INTEGER NOT NULL CHECK (subtotal_pkr >= 0),
  delivery_fee_pkr INTEGER NOT NULL CHECK (delivery_fee_pkr >= 0),
  total_pkr INTEGER NOT NULL CHECK (total_pkr >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'confirmed', 'cleaning', 'out_for_delivery', 'delivered', 'cancelled')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_status_created
  ON public.orders (status, created_at DESC);

-- 7. Order Line Items (Snapshot of batch, cut, weight, and server-verified price)
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  batch_id UUID NOT NULL REFERENCES public.daily_batches(id) ON DELETE RESTRICT,
  species_name TEXT NOT NULL,
  cut_option_id UUID NOT NULL REFERENCES public.cut_options(id) ON DELETE RESTRICT,
  cut_label TEXT NOT NULL,
  weight_grams INTEGER NOT NULL CHECK (weight_grams > 0),
  unit_price_per_kg_pkr INTEGER NOT NULL CHECK (unit_price_per_kg_pkr > 0),
  cut_fee_per_kg_pkr INTEGER NOT NULL CHECK (cut_fee_per_kg_pkr >= 0),
  line_total_pkr INTEGER NOT NULL CHECK (line_total_pkr > 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
  ON public.order_items (order_id);
