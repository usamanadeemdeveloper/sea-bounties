-- 0007_cuts_slots_settings.sql
-- Dynamic delivery_slots, store_settings (harbor badge/notice), and dynamic slot check in create_order_atomic.

CREATE TABLE IF NOT EXISTS public.delivery_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true
);

INSERT INTO public.delivery_slots (slug, label, sort_order, is_active)
VALUES
  ('morning_8_12', 'Morning (8:00 AM – 12:00 PM)', 1, true),
  ('evening_4_8', 'Evening (4:00 PM – 8:00 PM)', 2, true)
ON CONFLICT (slug) DO NOTHING;

-- Relax static CHECK on orders.delivery_slot so admin-created slots work dynamically
ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_delivery_slot_check;

CREATE TABLE IF NOT EXISTS public.store_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  hero_badge_text TEXT NOT NULL DEFAULT 'Landed Daily at Keamari & Ibrahim Hyderi',
  harbor_notice TEXT,
  is_store_open BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.store_settings (id, hero_badge_text, harbor_notice, is_store_open)
VALUES (
  'default',
  'Landed Daily at Keamari & Ibrahim Hyderi',
  NULL,
  true
)
ON CONFLICT (id) DO NOTHING;

-- RLS policies for delivery_slots and store_settings
ALTER TABLE public.delivery_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active delivery slots"
  ON public.delivery_slots FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage delivery slots"
  ON public.delivery_slots FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

CREATE POLICY "Public can read store settings"
  ON public.store_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage store settings"
  ON public.store_settings FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Update create_order_atomic to validate delivery_slot against public.delivery_slots
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_idempotency_key UUID,
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_delivery_zone_id UUID,
  p_delivery_address TEXT,
  p_delivery_slot TEXT,
  p_payment_method TEXT,
  p_notes TEXT,
  p_items JSONB
)
RETURNS TABLE (
  order_id UUID,
  order_code TEXT,
  subtotal_pkr INTEGER,
  delivery_fee_pkr INTEGER,
  total_pkr INTEGER
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing RECORD;
  v_zone RECORD;
  v_item JSONB;
  v_batch RECORD;
  v_cut RECORD;
  v_weight_grams INTEGER;
  v_line_total INTEGER;
  v_subtotal INTEGER := 0;
  v_delivery_fee INTEGER := 0;
  v_total INTEGER := 0;
  v_order_id UUID;
  v_order_code TEXT;
BEGIN
  SELECT o.id, o.order_code, o.subtotal_pkr, o.delivery_fee_pkr, o.total_pkr
    INTO v_existing
    FROM public.orders o
   WHERE o.idempotency_key = p_idempotency_key;

  IF FOUND THEN
    RETURN QUERY SELECT
      v_existing.id,
      v_existing.order_code,
      v_existing.subtotal_pkr,
      v_existing.delivery_fee_pkr,
      v_existing.total_pkr;
    RETURN;
  END IF;

  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'EMPTY_CART: Order must contain at least one item.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.store_settings ss
     WHERE ss.id = 'default' AND ss.is_store_open = false
  ) THEN
    RAISE EXCEPTION 'STORE_CLOSED: Harbor dispatch is currently closed for orders.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.delivery_slots ds
     WHERE ds.slug = p_delivery_slot AND ds.is_active = true
  ) THEN
    RAISE EXCEPTION 'INVALID_SLOT: Selected delivery slot is unavailable.';
  END IF;

  SELECT id, fee_pkr, free_above_pkr
    INTO v_zone
    FROM public.delivery_zones
   WHERE id = p_delivery_zone_id AND is_active = true;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'INVALID_ZONE: Selected delivery zone is unavailable.';
  END IF;

  v_order_code := 'SB-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::TEXT, '-', '') FROM 1 FOR 6));

  FOR v_item IN
    SELECT value
      FROM jsonb_array_elements(p_items) AS value
     ORDER BY (value ->> 'batchId') ASC
  LOOP
    v_weight_grams := (v_item ->> 'weightGrams')::INTEGER;

    IF v_weight_grams IS NULL OR v_weight_grams < 250 THEN
      RAISE EXCEPTION 'INVALID_WEIGHT: Minimum order weight is 250g.';
    END IF;

    UPDATE public.daily_batches b
       SET remaining_grams = b.remaining_grams - v_weight_grams
     WHERE b.id = (v_item ->> 'batchId')::UUID
       AND b.is_active = true
       AND b.remaining_grams >= v_weight_grams
     RETURNING b.id, b.species_id, b.price_per_kg_pkr, b.min_order_grams
       INTO v_batch;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'INSUFFICIENT_STOCK: Requested catch weight is no longer available.';
    END IF;

    IF v_weight_grams < v_batch.min_order_grams THEN
      RAISE EXCEPTION 'BELOW_MIN_WEIGHT: Weight is below minimum batch order.';
    END IF;

    SELECT c.id, c.label, c.fee_per_kg_pkr
      INTO v_cut
      FROM public.cut_options c
      JOIN public.species_cuts sc ON sc.cut_option_id = c.id
     WHERE c.id = (v_item ->> 'cutOptionId')::UUID
       AND sc.species_id = v_batch.species_id;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'INVALID_CUT: Selected cut option is not valid for this species.';
    END IF;

    v_line_total := ROUND(((v_batch.price_per_kg_pkr + v_cut.fee_per_kg_pkr) * v_weight_grams) / 1000.0)::INTEGER;
    v_subtotal := v_subtotal + v_line_total;
  END LOOP;

  IF v_zone.free_above_pkr IS NOT NULL AND v_subtotal >= v_zone.free_above_pkr THEN
    v_delivery_fee := 0;
  ELSE
    v_delivery_fee := v_zone.fee_pkr;
  END IF;

  v_total := v_subtotal + v_delivery_fee;

  INSERT INTO public.orders (
    order_code,
    idempotency_key,
    customer_name,
    customer_phone,
    delivery_zone_id,
    delivery_address,
    delivery_slot,
    payment_method,
    notes,
    subtotal_pkr,
    delivery_fee_pkr,
    total_pkr
  )
  VALUES (
    v_order_code,
    p_idempotency_key,
    TRIM(p_customer_name),
    TRIM(p_customer_phone),
    p_delivery_zone_id,
    TRIM(p_delivery_address),
    p_delivery_slot,
    p_payment_method,
    NULLIF(TRIM(COALESCE(p_notes, '')), ''),
    v_subtotal,
    v_delivery_fee,
    v_total
  )
  RETURNING id INTO v_order_id;

  INSERT INTO public.order_items (
    order_id,
    batch_id,
    species_name,
    cut_option_id,
    cut_label,
    weight_grams,
    unit_price_per_kg_pkr,
    cut_fee_per_kg_pkr,
    line_total_pkr
  )
  SELECT
    v_order_id,
    b.id,
    s.name,
    c.id,
    c.label,
    (elem ->> 'weightGrams')::INTEGER,
    b.price_per_kg_pkr,
    c.fee_per_kg_pkr,
    ROUND(((b.price_per_kg_pkr + c.fee_per_kg_pkr) * (elem ->> 'weightGrams')::INTEGER) / 1000.0)::INTEGER
  FROM jsonb_array_elements(p_items) AS elem
  JOIN public.daily_batches b ON b.id = (elem ->> 'batchId')::UUID
  JOIN public.species s ON s.id = b.species_id
  JOIN public.cut_options c ON c.id = (elem ->> 'cutOptionId')::UUID;

  RETURN QUERY SELECT v_order_id, v_order_code, v_subtotal, v_delivery_fee, v_total;
END;
$$;
