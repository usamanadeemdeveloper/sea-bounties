-- 0005_storage_and_rate_limit.sql
-- 1. Supabase Storage bucket for morning catch photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'catch-images',
  'catch-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public can view catch images"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'catch-images');

CREATE POLICY "Admins can upload catch images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'catch-images'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "Admins can update catch images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'catch-images'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "Admins can delete catch images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'catch-images'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 2. Sliding-window COD anti-spam rate limit table & RPC
CREATE TABLE IF NOT EXISTS public.checkout_rate_limits (
  rate_key TEXT PRIMARY KEY,
  attempt_count INTEGER NOT NULL DEFAULT 1,
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.check_checkout_rate_limit(
  p_rate_key TEXT,
  p_max_attempts INTEGER DEFAULT 5,
  p_window_seconds INTEGER DEFAULT 600
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row RECORD;
BEGIN
  SELECT attempt_count, window_started_at
    INTO v_row
    FROM public.checkout_rate_limits
   WHERE rate_key = p_rate_key
   FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO public.checkout_rate_limits (rate_key, attempt_count, window_started_at)
    VALUES (p_rate_key, 1, now());
    RETURN true;
  END IF;

  IF v_row.window_started_at + make_interval(secs => p_window_seconds) < now() THEN
    UPDATE public.checkout_rate_limits
       SET attempt_count = 1,
           window_started_at = now()
     WHERE rate_key = p_rate_key;
    RETURN true;
  END IF;

  IF v_row.attempt_count >= p_max_attempts THEN
    RETURN false;
  END IF;

  UPDATE public.checkout_rate_limits
     SET attempt_count = attempt_count + 1
   WHERE rate_key = p_rate_key;

  RETURN true;
END;
$$;
