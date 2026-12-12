-- 0012_ip_security_bans.sql
-- IP rate-limit strike tracking, AI/admin/system IP bans, RLS, and O(1) hot-path blocking

ALTER TABLE public.checkout_rate_limits
  ADD COLUMN IF NOT EXISTS ip_address TEXT,
  ADD COLUMN IF NOT EXISTS scope TEXT,
  ADD COLUMN IF NOT EXISTS strike_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_blocked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_blocked
  ON public.checkout_rate_limits (ip_address, last_blocked_at DESC)
  WHERE ip_address IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_rate_limits_strikes
  ON public.checkout_rate_limits (strike_count DESC, updated_at DESC)
  WHERE strike_count > 0;

CREATE TABLE IF NOT EXISTS public.blocked_ips (
  ip_address TEXT PRIMARY KEY,
  reason TEXT NOT NULL,
  banned_by TEXT NOT NULL CHECK (banned_by IN ('ai', 'admin', 'system')),
  strikes INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  banned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_blocked_ips_active
  ON public.blocked_ips (is_active, expires_at)
  WHERE is_active = true;

ALTER TABLE public.checkout_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_ips ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage rate limits" ON public.checkout_rate_limits;
CREATE POLICY "Admins can manage rate limits"
  ON public.checkout_rate_limits FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

DROP POLICY IF EXISTS "Admins can manage blocked IPs" ON public.blocked_ips;
CREATE POLICY "Admins can manage blocked IPs"
  ON public.blocked_ips FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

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
  v_scope TEXT := NULL;
  v_ip TEXT := NULL;
  v_is_trackable_ip BOOLEAN := false;
  v_new_strikes INTEGER := 0;
BEGIN
  IF p_rate_key LIKE 'rl:%:%' THEN
    v_scope := NULLIF(split_part(p_rate_key, ':', 2), '');
    v_ip := NULLIF(split_part(p_rate_key, ':', 3), '');
    v_is_trackable_ip :=
      v_scope IS NOT NULL
      AND v_scope <> 'ai_alert_lock'
      AND v_ip IS NOT NULL
      AND v_ip NOT IN ('local', 'unknown-ip');
  END IF;

  IF v_is_trackable_ip AND EXISTS (
    SELECT 1
      FROM public.blocked_ips
     WHERE ip_address = v_ip
       AND is_active = true
       AND (expires_at IS NULL OR expires_at > now())
  ) THEN
    RETURN false;
  END IF;

  SELECT attempt_count, window_started_at, strike_count
    INTO v_row
    FROM public.checkout_rate_limits
   WHERE rate_key = p_rate_key
   FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO public.checkout_rate_limits (
      rate_key, ip_address, scope, attempt_count, window_started_at, updated_at
    )
    VALUES (
      p_rate_key,
      CASE WHEN v_is_trackable_ip THEN v_ip ELSE NULL END,
      v_scope,
      1,
      now(),
      now()
    );
    RETURN true;
  END IF;

  IF v_row.window_started_at + make_interval(secs => p_window_seconds) < now() THEN
    UPDATE public.checkout_rate_limits
       SET attempt_count = 1,
           window_started_at = now(),
           ip_address = COALESCE(ip_address, CASE WHEN v_is_trackable_ip THEN v_ip ELSE NULL END),
           scope = COALESCE(scope, v_scope),
           updated_at = now()
     WHERE rate_key = p_rate_key;
    RETURN true;
  END IF;

  IF v_row.attempt_count >= p_max_attempts THEN
    v_new_strikes := COALESCE(v_row.strike_count, 0) + 1;

    UPDATE public.checkout_rate_limits
       SET strike_count = v_new_strikes,
           last_blocked_at = now(),
           ip_address = COALESCE(ip_address, CASE WHEN v_is_trackable_ip THEN v_ip ELSE NULL END),
           scope = COALESCE(scope, v_scope),
           updated_at = now()
     WHERE rate_key = p_rate_key;

    IF v_is_trackable_ip AND v_new_strikes >= 3 THEN
      INSERT INTO public.blocked_ips (
        ip_address, reason, banned_by, strikes, is_active, banned_at, expires_at, updated_at
      )
      VALUES (
        v_ip,
        'Auto-banned by system after repeated rate-limit violations.',
        'system',
        v_new_strikes,
        true,
        now(),
        now() + interval '24 hours',
        now()
      )
      ON CONFLICT (ip_address) DO UPDATE
      SET strikes = GREATEST(public.blocked_ips.strikes, EXCLUDED.strikes),
          is_active = true,
          banned_at = CASE
            WHEN public.blocked_ips.is_active THEN public.blocked_ips.banned_at
            ELSE now()
          END,
          expires_at = COALESCE(public.blocked_ips.expires_at, EXCLUDED.expires_at),
          updated_at = now();
    END IF;

    RETURN false;
  END IF;

  UPDATE public.checkout_rate_limits
     SET attempt_count = attempt_count + 1,
         updated_at = now()
   WHERE rate_key = p_rate_key;

  RETURN true;
END;
$$;
