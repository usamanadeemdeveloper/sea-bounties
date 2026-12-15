-- 0017_ip_ladder.sql
-- Graduated IP enforcement: warn -> final warn -> 15 min -> 24 h -> 7 d -> admin-approved permanent block.
-- Also: atomic offense counting, fixes ban renewal after expiry, and locks the rate-limit RPCs
-- to the server (previously anyone with the public key could call them and ban arbitrary IPs).

-- 1. Ladder columns on blocked_ips ---------------------------------------------------------------
ALTER TABLE public.blocked_ips
  ADD COLUMN IF NOT EXISTS level SMALLINT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS permanent_proposed BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS evidence JSONB;

-- 2. Per-IP offense state (decays over time) -----------------------------------------------------
CREATE TABLE IF NOT EXISTS public.ip_offenses (
  ip_address TEXT PRIMARY KEY,
  offense_count INTEGER NOT NULL DEFAULT 0,
  ban_count INTEGER NOT NULL DEFAULT 0,
  last_offense_at TIMESTAMPTZ,
  last_action TEXT,
  scopes JSONB NOT NULL DEFAULT '{}'::jsonb,
  signals JSONB NOT NULL DEFAULT '{}'::jsonb,
  first_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.ip_offenses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage ip offenses" ON public.ip_offenses;
CREATE POLICY "Admins can manage ip offenses"
  ON public.ip_offenses FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 2b. Addresses of the signed-in owner. They are never warned or blocked by the ladder.
CREATE TABLE IF NOT EXISTS public.trusted_ips (
  ip_address TEXT PRIMARY KEY,
  label TEXT,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.trusted_ips ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can manage trusted ips" ON public.trusted_ips;
CREATE POLICY "Admins can manage trusted ips"
  ON public.trusted_ips FOR ALL
  TO authenticated
  USING ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  WITH CHECK ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Block rows for addresses the owner has used recently are ignored below, so a stray block
-- on the owner's own address can never lock them out.

-- 3. Ladder function ------------------------------------------------------------------------------
-- Offense steps (warnings decay after 48 h without trouble, ban history after 30 days):
--   no prior ban : offense 1 = warn, 2 = final warn, 3 = 15 min ban
--   1 prior ban  : offense 1 = final warn, 2 = 24 h ban
--   2 prior bans : offense 1 = final warn, 2 = 7 day ban
--   3+ prior bans: offense 1 = final warn, 2 = 7 day ban + flagged for permanent-block review
-- Offenses within 20 s of the previous one count once (double clicks, bursts).
-- Permanent blocks are never created here: an admin must approve them.
CREATE OR REPLACE FUNCTION public.record_ip_offense(
  p_ip TEXT,
  p_scope TEXT,
  p_signal TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now TIMESTAMPTZ := now();
  v ip_offenses%ROWTYPE;
  v_existing blocked_ips%ROWTYPE;
  v_threshold INTEGER;
  v_ban INTERVAL;
  v_action TEXT;
  v_until TIMESTAMPTZ;
  v_new_until TIMESTAMPTZ;
  v_review BOOLEAN := false;
  v_burst BOOLEAN := false;
BEGIN
  IF p_ip IS NULL OR p_ip IN ('', 'local', 'unknown-ip') THEN
    RETURN jsonb_build_object('action', 'none', 'level', 0, 'retry_seconds', NULL, 'needs_review', false);
  END IF;

  -- The owner's recent addresses are exempt from the ladder entirely.
  IF EXISTS (
    SELECT 1 FROM public.trusted_ips
     WHERE ip_address = p_ip AND last_seen_at > now() - interval '14 days'
  ) THEN
    RETURN jsonb_build_object('action', 'none', 'level', 0, 'retry_seconds', NULL, 'needs_review', false);
  END IF;

  IF random() < 0.01 THEN
    DELETE FROM public.checkout_rate_limits
     WHERE updated_at < now() - interval '3 days' AND strike_count = 0;
    DELETE FROM public.ip_offenses o
     WHERE o.updated_at < now() - interval '90 days'
       AND NOT EXISTS (SELECT 1 FROM public.blocked_ips b WHERE b.ip_address = o.ip_address AND b.is_active);
  END IF;

  INSERT INTO public.ip_offenses (ip_address) VALUES (p_ip) ON CONFLICT (ip_address) DO NOTHING;
  SELECT * INTO v FROM public.ip_offenses WHERE ip_address = p_ip FOR UPDATE;

  IF v.last_offense_at IS NOT NULL AND v.last_offense_at < v_now - interval '48 hours' THEN
    v.offense_count := 0;
  END IF;
  IF v.last_offense_at IS NOT NULL AND v.last_offense_at < v_now - interval '30 days' THEN
    v.ban_count := 0;
    v.scopes := '{}'::jsonb;
    v.signals := '{}'::jsonb;
  END IF;

  v_burst := v.last_offense_at IS NOT NULL
    AND v.last_offense_at > v_now - interval '20 seconds'
    AND v.last_action IS NOT NULL;

  IF v_burst THEN
    SELECT expires_at INTO v_until FROM public.blocked_ips
     WHERE ip_address = p_ip AND is_active = true;
    RETURN jsonb_build_object(
      'action', v.last_action,
      'level', v.ban_count,
      'retry_seconds', CASE WHEN v_until IS NOT NULL AND v_until > v_now
                            THEN ceil(extract(epoch FROM (v_until - v_now)))::int END,
      'needs_review', false
    );
  END IF;

  v.offense_count := v.offense_count + 1;
  v.scopes := jsonb_set(v.scopes, ARRAY[COALESCE(p_scope, 'unknown')],
    to_jsonb(COALESCE((v.scopes ->> COALESCE(p_scope, 'unknown'))::int, 0) + 1));
  v.signals := jsonb_set(v.signals, ARRAY[COALESCE(p_signal, 'unknown')],
    to_jsonb(COALESCE((v.signals ->> COALESCE(p_signal, 'unknown'))::int, 0) + 1));

  v_threshold := CASE WHEN v.ban_count = 0 THEN 3 ELSE 2 END;

  IF v.offense_count < v_threshold - 1 THEN
    v_action := 'warn';
  ELSIF v.offense_count = v_threshold - 1 THEN
    v_action := 'final_warn';
  ELSE
    v_action := 'ban';
    v_ban := CASE v.ban_count
      WHEN 0 THEN interval '15 minutes'
      WHEN 1 THEN interval '24 hours'
      ELSE interval '7 days'
    END;
    v_review := v.ban_count >= 3;
    v.ban_count := v.ban_count + 1;
    v.offense_count := 0;
  END IF;

  UPDATE public.ip_offenses
     SET offense_count = v.offense_count,
         ban_count = v.ban_count,
         last_offense_at = v_now,
         last_action = v_action,
         scopes = v.scopes,
         signals = v.signals,
         updated_at = v_now
   WHERE ip_address = p_ip;

  IF v_action = 'ban' THEN
    SELECT * INTO v_existing FROM public.blocked_ips WHERE ip_address = p_ip FOR UPDATE;

    IF FOUND AND v_existing.is_active AND v_existing.expires_at IS NULL THEN
      v_new_until := NULL; -- already permanent: never downgrade
    ELSE
      v_new_until := v_now + v_ban;
      IF FOUND AND v_existing.is_active AND v_existing.expires_at IS NOT NULL
         AND v_existing.expires_at > v_new_until THEN
        v_new_until := v_existing.expires_at; -- never shorten an active longer ban
      END IF;
    END IF;

    INSERT INTO public.blocked_ips (
      ip_address, reason, banned_by, strikes, is_active, banned_at, expires_at, updated_at, level
    )
    VALUES (
      p_ip,
      'Automatic block (level ' || v.ban_count || ') after repeated unusual activity.',
      'system', v.ban_count, true, v_now, v_new_until, v_now, v.ban_count
    )
    ON CONFLICT (ip_address) DO UPDATE
      SET reason = EXCLUDED.reason,
          banned_by = CASE WHEN public.blocked_ips.is_active AND public.blocked_ips.banned_by = 'admin'
                           THEN 'admin' ELSE 'system' END,
          strikes = EXCLUDED.strikes,
          is_active = true,
          banned_at = EXCLUDED.banned_at,
          expires_at = EXCLUDED.expires_at,
          level = EXCLUDED.level,
          updated_at = EXCLUDED.updated_at;
  END IF;

  RETURN jsonb_build_object(
    'action', v_action,
    'level', v.ban_count,
    'retry_seconds', CASE WHEN v_action = 'ban' THEN ceil(extract(epoch FROM v_ban))::int END,
    'needs_review', v_review
  );
END;
$$;

-- 4. Rate limiter v2 (explicit IP, no auto-ban: the ladder decides) ------------------------------
CREATE OR REPLACE FUNCTION public.check_rate_limit_v2(
  p_rate_key TEXT,
  p_max_attempts INTEGER,
  p_window_seconds INTEGER,
  p_ip TEXT DEFAULT NULL,
  p_scope TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row RECORD;
  v_trackable BOOLEAN := p_ip IS NOT NULL AND p_ip NOT IN ('', 'local', 'unknown-ip');
BEGIN
  IF random() < 0.005 THEN
    DELETE FROM public.checkout_rate_limits
     WHERE updated_at < now() - interval '3 days' AND strike_count = 0;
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
      p_rate_key, CASE WHEN v_trackable THEN p_ip END, p_scope, 1, now(), now()
    );
    RETURN true;
  END IF;

  IF v_row.window_started_at + make_interval(secs => p_window_seconds) < now() THEN
    UPDATE public.checkout_rate_limits
       SET attempt_count = 1, window_started_at = now(), updated_at = now()
     WHERE rate_key = p_rate_key;
    RETURN true;
  END IF;

  IF v_row.attempt_count >= p_max_attempts THEN
    UPDATE public.checkout_rate_limits
       SET strike_count = COALESCE(v_row.strike_count, 0) + 1,
           last_blocked_at = now(),
           ip_address = COALESCE(ip_address, CASE WHEN v_trackable THEN p_ip END),
           scope = COALESCE(scope, p_scope),
           updated_at = now()
     WHERE rate_key = p_rate_key;
    RETURN false;
  END IF;

  UPDATE public.checkout_rate_limits
     SET attempt_count = attempt_count + 1, updated_at = now()
   WHERE rate_key = p_rate_key;
  RETURN true;
END;
$$;

-- 5. Lock RPCs to the server: anyone with the public key could previously call the old limiter
--    with a victim's key and get that IP banned. Only the service role may call them now.
REVOKE ALL ON FUNCTION public.record_ip_offense(TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_ip_offense(TEXT, TEXT, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.check_rate_limit_v2(TEXT, INTEGER, INTEGER, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_rate_limit_v2(TEXT, INTEGER, INTEGER, TEXT, TEXT) TO service_role;

REVOKE ALL ON FUNCTION public.check_checkout_rate_limit(TEXT, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_checkout_rate_limit(TEXT, INTEGER, INTEGER) TO service_role;
