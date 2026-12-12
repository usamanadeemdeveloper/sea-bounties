import { type ApiEndpointContract, httpClient } from '@/lib/api/httpClient';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isIpBlocked, isTrackableClientIp, recordSecurityStrikeAndTriage } from './ipThreatAi';

type UpstashPipelineItem = Array<string | number>;

interface UpstashPipelineResult {
  result?: number;
}

type UpstashPipelineEndpoint = ApiEndpointContract<
  UpstashPipelineItem[],
  UpstashPipelineResult[]
>;

interface RateLimitOptions {
  scope:
    | 'checkout'
    | 'admin_login'
    | 'admin_upload'
    | 'ai_support'
    | 'ai_admin'
    | 'ai_alert_lock'
    | 'payment_proof'
    | 'push_subscribe';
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
    const json = await httpClient.post<UpstashPipelineEndpoint>(
      `${redisUrl}/pipeline`,
      [
        ['INCR', scopedKey],
        ['EXPIRE', scopedKey, windowSeconds, 'NX'],
      ],
      {
        headers: { Authorization: `Bearer ${redisToken}` },
      }
    );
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
 * 3. Triggers non-blocking AI threat triage when a trackable client IP breaches a limit.
 */
export async function checkRateLimit({
  scope,
  identifier,
  maxAttempts = 5,
  windowSeconds = 600,
}: RateLimitOptions): Promise<boolean> {
  const clientIp = identifier.split(':')[0] ?? identifier;
  const trackable = scope !== 'ai_alert_lock' && isTrackableClientIp(clientIp);

  if (trackable && (await isIpBlocked(clientIp))) {
    return false;
  }

  const scopedKey = `rl:${scope}:${identifier}`;
  const redisAllowed = await checkWithUpstashRedis(scopedKey, maxAttempts, windowSeconds);
  if (redisAllowed !== null) {
    if (!redisAllowed && trackable) {
      void recordSecurityStrikeAndTriage({
        ipAddress: clientIp,
        scope,
        signal: 'rate_limit_breach',
      }).catch(() => {});
    }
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

  const allowed = Boolean(data);
  if (!allowed && trackable) {
    void recordSecurityStrikeAndTriage({
      ipAddress: clientIp,
      scope,
      signal: 'rate_limit_breach',
    }).catch(() => {});
  }

  return allowed;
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

export function getClientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
}

export function checkPaymentProofRateLimit(identifier: string): Promise<boolean> {
  return checkRateLimit({
    scope: 'payment_proof',
    identifier,
    maxAttempts: 6,
    windowSeconds: 600,
  });
}

export function checkPushSubscribeRateLimit(identifier: string): Promise<boolean> {
  return checkRateLimit({
    scope: 'push_subscribe',
    identifier,
    maxAttempts: 10,
    windowSeconds: 600,
  });
}
