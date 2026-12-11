import { createSupabaseServerClient } from '@/lib/supabase/server';

interface RateLimitOptions {
  scope:
    | 'checkout'
    | 'admin_login'
    | 'admin_upload'
    | 'ai_support'
    | 'ai_admin'
    | 'ai_alert_lock';
  identifier: string;
  maxAttempts?: number;
  windowSeconds?: number;
}

async function checkWithUpstashRedis(
  scopedKey: string,
  maxAttempts: number,
  windowSeconds: number
): Promise<boolean | null> {
  const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
  const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!redisUrl || !redisToken) {
    return null;
  }

  try {
    const res = await fetch(`${redisUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${redisToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', scopedKey],
        ['EXPIRE', scopedKey, windowSeconds, 'NX'],
      ]),
    });

    if (!res.ok) return null;
    const json = (await res.json()) as Array<{ result?: number }>;
    const count = json[0]?.result ?? 1;
    return count <= maxAttempts;
  } catch {
    return null;
  }
}

/**
 * Dual-strategy rate limiter:
 * 1. Uses Upstash Redis REST pipeline when configured (zero extra SDKs, sub-10ms).
 * 2. Falls back to PostgreSQL check_checkout_rate_limit RPC when Redis is not set.
 */
export async function checkRateLimit({
  scope,
  identifier,
  maxAttempts = 5,
  windowSeconds = 600,
}: RateLimitOptions): Promise<boolean> {
  const scopedKey = `rl:${scope}:${identifier}`;
  const redisAllowed = await checkWithUpstashRedis(scopedKey, maxAttempts, windowSeconds);
  if (redisAllowed !== null) {
    return redisAllowed;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return true;
  }

  const { data, error } = await supabase.rpc('check_checkout_rate_limit', {
    p_rate_key: scopedKey,
    p_max_attempts: maxAttempts,
    p_window_seconds: windowSeconds,
  });

  if (error) {
    return true;
  }

  return Boolean(data);
}

export function checkCheckoutRateLimit(identifier: string): Promise<boolean> {
  return checkRateLimit({
    scope: 'checkout',
    identifier,
    maxAttempts: 5,
    windowSeconds: 600,
  });
}

export function checkAdminLoginRateLimit(identifier: string): Promise<boolean> {
  return checkRateLimit({
    scope: 'admin_login',
    identifier,
    maxAttempts: 8,
    windowSeconds: 600,
  });
}

export function checkAiSupportRateLimit(identifier: string): Promise<boolean> {
  return checkRateLimit({
    scope: 'ai_support',
    identifier,
    maxAttempts: 15,
    windowSeconds: 600,
  });
}

export function checkAiAdminRateLimit(identifier: string): Promise<boolean> {
  return checkRateLimit({
    scope: 'ai_admin',
    identifier,
    maxAttempts: 30,
    windowSeconds: 600,
  });
}

/**
 * Distributed atomic lock (Upstash Redis INCR+EXPIRE NX or Postgres RPC)
 * so concurrent orders on the same low-stock batch only trigger 1 alert wave.
 */
export function claimProactiveAlertLock(key: string): Promise<boolean> {
  return checkRateLimit({
    scope: 'ai_alert_lock',
    identifier: key,
    maxAttempts: 1,
    windowSeconds: 300,
  });
}
