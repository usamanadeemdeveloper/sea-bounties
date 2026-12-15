import { z } from 'zod';
import { generateValidatedAiJson } from '@/lib/ai/provider';
import { buildPermanentBlockReviewPrompt } from '@/lib/ai/prompts';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { requireAdminSession } from '@/lib/supabase/auth';
import { isDefaultOwnerEmail } from '@/lib/supabase/admin';
import { isAllowlistedIp, isTrackableClientIp, normalizeClientIp } from './ip';
import type { LadderAction, LadderOutcome } from './ladderMessages';

export { isTrackableClientIp };

export interface SecurityStrikeInput {
  ipAddress: string;
  scope: string;
  signal: 'rate_limit_breach' | 'turnstile_failed' | 'timing_anomaly' | 'auth_abuse';
  /** Accepted for caller convenience but never stored or sent to the AI (attacker-controlled text). */
  userAgent?: string | null;
}

const permanentReviewSchema = z.object({
  permanent: z.boolean(),
  confidence: z.number().min(0).max(1),
  reason: z.string().trim().min(5).max(240),
});

const PERMANENT_CONFIDENCE_THRESHOLD = 0.8;

export interface ActiveIpBlock {
  /** ISO time the block ends, or null when permanent. */
  expiresAt: string | null;
}

const TRUSTED_WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

/** A signed-in admin can never be warned or blocked, whatever address they are on. */
async function isSignedInAdmin(): Promise<boolean> {
  try {
    const auth = await requireAdminSession();
    return auth.authorized && !auth.isDemoMode;
  } catch {
    return false; // no request context (e.g. background task)
  }
}

async function isTrustedIp(ip: string): Promise<boolean> {
  if (isAllowlistedIp(ip)) return true;
  const admin = createSupabaseAdminClient();
  if (!admin) return false;

  const { data } = await admin
    .from('trusted_ips')
    .select('last_seen_at')
    .eq('ip_address', ip)
    .maybeSingle();

  return Boolean(data && Date.now() - new Date(data.last_seen_at).getTime() < TRUSTED_WINDOW_MS);
}

/**
 * Remembers the address the owner is signed in from. For the next 14 days that address is exempt from
 * warnings and blocks, so the owner can still reach the admin login if they mistype a password a few times.
 */
export async function trustOwnerIp(ipAddress: string, email: string | null | undefined): Promise<void> {
  const ip = normalizeClientIp(ipAddress);
  if (!isTrackableClientIp(ip) || !isDefaultOwnerEmail(email)) return;

  const admin = createSupabaseAdminClient();
  if (!admin) return;

  await admin
    .from('trusted_ips')
    .upsert(
      { ip_address: ip, label: 'owner', last_seen_at: new Date().toISOString() },
      { onConflict: 'ip_address' }
    );
}

/** Fresh (uncached) lookup used by server actions and the rate limiter. */
export async function getIpBlock(ipAddress: string): Promise<ActiveIpBlock | null> {
  const ip = normalizeClientIp(ipAddress);
  if (!isTrackableClientIp(ip)) return null;

  const admin = createSupabaseAdminClient();
  if (!admin) return null;

  if ((await isSignedInAdmin()) || (await isTrustedIp(ip))) return null;

  const { data } = await admin
    .from('blocked_ips')
    .select('expires_at')
    .eq('ip_address', ip)
    .eq('is_active', true)
    .maybeSingle();

  if (!data) return null;
  if (data.expires_at && new Date(data.expires_at).getTime() <= Date.now()) return null;
  return { expiresAt: data.expires_at };
}

export async function isIpBlocked(ipAddress: string): Promise<boolean> {
  return (await getIpBlock(ipAddress)) !== null;
}

/**
 * Records one offense for an IP and returns where it now stands on the ladder
 * (warning, final warning, or a timed block). Escalation, decay and de-duplication
 * all happen atomically inside the `record_ip_offense` database function.
 */
export async function recordSecurityStrikeAndTriage({
  ipAddress,
  scope,
  signal,
}: SecurityStrikeInput): Promise<LadderOutcome | null> {
  const ip = normalizeClientIp(ipAddress);
  if (!isTrackableClientIp(ip) || scope === 'ai_alert_lock') return null;

  const admin = createSupabaseAdminClient();
  if (!admin) return null;

  // Never count offenses against a signed-in admin or an allowlisted address (the database also
  // skips the owner's trusted addresses).
  if (isAllowlistedIp(ip) || (await isSignedInAdmin())) return null;

  const { data, error } = await admin.rpc('record_ip_offense', {
    p_ip: ip,
    p_scope: scope,
    p_signal: signal,
  });
  if (error || !data) return null;

  const outcome: LadderOutcome = {
    action: data.action as LadderAction,
    level: data.level,
    retrySeconds: data.retry_seconds,
    needsReview: data.needs_review,
  };

  if (outcome.needsReview) {
    void reviewPermanentCandidate(ip).catch(() => {});
  }

  return outcome;
}

/**
 * Asks the AI whether a repeat offender looks deliberate. The AI only ever sees aggregate counters.
 * It can never block permanently by itself: a positive answer just flags the IP for the owner to approve.
 */
async function reviewPermanentCandidate(ip: string): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  const [{ data: offenses }, { data: block }] = await Promise.all([
    admin.from('ip_offenses').select('*').eq('ip_address', ip).maybeSingle(),
    admin.from('blocked_ips').select('permanent_proposed, expires_at, is_active').eq('ip_address', ip).maybeSingle(),
  ]);

  if (!offenses || !block || block.permanent_proposed) return;
  if (block.is_active && block.expires_at === null) return; // already permanent

  const dayMs = 24 * 60 * 60 * 1000;
  const input = {
    banCount: offenses.ban_count,
    scopes: offenses.scopes,
    signals: offenses.signals,
    firstSeenDaysAgo: Math.round((Date.now() - new Date(offenses.first_seen_at).getTime()) / dayMs),
    lastOffenseHoursAgo: offenses.last_offense_at
      ? Math.round((Date.now() - new Date(offenses.last_offense_at).getTime()) / 3_600_000)
      : 0,
  };

  const { systemPrompt, userPrompt } = buildPermanentBlockReviewPrompt(input);
  const ai = await generateValidatedAiJson({
    systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
    schema: permanentReviewSchema,
    preferredProvider: 'gemini',
    temperature: 0.1,
  });

  const summary = `${offenses.ban_count} blocks, scopes ${JSON.stringify(offenses.scopes)}`;
  let reason: string;
  if (ai.ok) {
    if (!ai.data.permanent || ai.data.confidence < PERMANENT_CONFIDENCE_THRESHOLD) return;
    reason = `AI recommends a permanent block (${Math.round(ai.data.confidence * 100)}% sure): ${ai.data.reason}`;
  } else {
    // AI unavailable: repeated offenses after several blocks still deserve a human look.
    reason = `Repeated abuse after ${offenses.ban_count} temporary blocks. Review recommended.`;
  }

  await admin
    .from('blocked_ips')
    .update({
      permanent_proposed: true,
      reason: reason.slice(0, 240),
      evidence: { ...input, summary },
      updated_at: new Date().toISOString(),
    })
    .eq('ip_address', ip);
}
