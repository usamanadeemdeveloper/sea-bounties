import { type ApiEndpointContract, httpClient } from '@/lib/api/httpClient';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { getClientIpFromHeaders, isTrackableClientIp } from './ip';
import { getIpBlock, recordSecurityStrikeAndTriage } from './ipThreatAi';
import { blockedMessage, describeLadderOutcome } from './ladderMessages';

type UpstashPipelineItem = Array<string | number>;

interface UpstashPipelineResult {
  result?: number;
}

type UpstashPipelineEndpoint = ApiEndpointContract<
  UpstashPipelineItem[],
  UpstashPipelineResult[]
>;

export interface RateLimitContext {
  /** Normalized client IP (see getClientIpFromHeaders). */
  ip: string;
  /** Optional extra key part, e.g. a phone number or admin email. */
  subject?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  /** Friendly notice for the user when a request is denied (warning, final warning or block). */
  message?: string;
}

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
  ip: string;
  subject?: string;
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
 * Rate limiter. Counting uses Upstash Redis when configured, otherwise the `check_rate_limit_v2`
 * database function. A denied request on a trackable IP feeds the escalation ladder
 * (warning -> final warning -> timed block) and the user gets a friendly notice.
 */
export async function checkRateLimit({
  scope,
  ip,
  subject,
  maxAttempts = 5,
  windowSeconds = 600,
}: RateLimitOptions): Promise<RateLimitResult> {
  const trackable = scope !== 'ai_alert_lock' && isTrackableClientIp(ip);

  if (trackable) {
    const block = await getIpBlock(ip);
    if (block) {
      return {
        allowed: false,
        message: blockedMessage(block.expiresAt ? new Date(block.expiresAt).getTime() : null),
      };
    }
  }

  const scopedKey = `rl:${scope}:${ip}${subject ? `|${subject}` : ''}`;
  let allowed: boolean;

  const redisAllowed = await checkWithUpstashRedis(scopedKey, maxAttempts, windowSeconds);
  if (redisAllowed !== null) {
    allowed = redisAllowed;
  } else {
    const supabase = createSupabaseAdminClient();
    if (!supabase) {
      return { allowed: true };
    }

    const { data, error } = await supabase.rpc('check_rate_limit_v2', {
      p_rate_key: scopedKey,
      p_max_attempts: maxAttempts,
      p_window_seconds: windowSeconds,
      p_ip: trackable ? ip : null,
      p_scope: scope,
    });
    if (error) {
      return { allowed: true };
    }
    allowed = Boolean(data);
  }

  if (allowed) {
    return { allowed: true };
  }

  const outcome = trackable
    ? await recordSecurityStrikeAndTriage({ ipAddress: ip, scope, signal: 'rate_limit_breach' }).catch(
        () => null
      )
    : null;

  return { allowed: false, message: describeLadderOutcome(outcome) ?? undefined };
}

export function checkCheckoutRateLimit(ctx: RateLimitContext): Promise<RateLimitResult> {
  return checkRateLimit({ scope: 'checkout', ...ctx, maxAttempts: 5, windowSeconds: 600 });
}

export function checkAdminLoginRateLimit(ctx: RateLimitContext): Promise<RateLimitResult> {
  return checkRateLimit({ scope: 'admin_login', ...ctx, maxAttempts: 8, windowSeconds: 600 });
}

export function checkAiSupportRateLimit(ctx: RateLimitContext): Promise<RateLimitResult> {
  return checkRateLimit({ scope: 'ai_support', ...ctx, maxAttempts: 15, windowSeconds: 600 });
}

export function checkAiAdminRateLimit(ctx: RateLimitContext): Promise<RateLimitResult> {
  return checkRateLimit({ scope: 'ai_admin', ...ctx, maxAttempts: 30, windowSeconds: 600 });
}

/**
 * Distributed atomic lock (Upstash Redis INCR+EXPIRE NX or Postgres RPC)
 * so concurrent orders on the same low-stock batch only trigger 1 alert wave.
 */
export async function claimProactiveAlertLock(key: string): Promise<boolean> {
  const result = await checkRateLimit({
    scope: 'ai_alert_lock',
    ip: 'system',
    subject: key,
    maxAttempts: 1,
    windowSeconds: 300,
  });
  return result.allowed;
}

export function getClientIp(request: Request): string {
  return getClientIpFromHeaders(request.headers);
}

export function checkPaymentProofRateLimit(ctx: RateLimitContext): Promise<RateLimitResult> {
  return checkRateLimit({ scope: 'payment_proof', ...ctx, maxAttempts: 6, windowSeconds: 600 });
}

export function checkPushSubscribeRateLimit(ctx: RateLimitContext): Promise<RateLimitResult> {
  return checkRateLimit({ scope: 'push_subscribe', ...ctx, maxAttempts: 10, windowSeconds: 600 });
}
