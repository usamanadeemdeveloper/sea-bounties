import { z } from 'zod';
import { generateValidatedAiJson } from '@/lib/ai/provider';
import { buildIpThreatTriagePrompt } from '@/lib/ai/prompts';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

const ipThreatDecisionSchema = z.object({
  decision: z.enum(['warn', 'ban']),
  banHours: z.number().int().min(1).max(8760).nullable(),
  reason: z.string().trim().min(5).max(240),
});

export interface SecurityStrikeInput {
  ipAddress: string;
  scope: string;
  signal: 'rate_limit_breach' | 'turnstile_failed' | 'timing_anomaly';
  userAgent?: string | null;
}

export function isTrackableClientIp(ipAddress: string | null | undefined): ipAddress is string {
  const ip = ipAddress?.trim() ?? '';
  return Boolean(ip && ip !== 'local' && ip !== 'unknown-ip');
}

export async function isIpBlocked(ipAddress: string): Promise<boolean> {
  if (!isTrackableClientIp(ipAddress)) {
    return false;
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return false;
  }

  const { data } = await admin
    .from('blocked_ips')
    .select('ip_address, expires_at')
    .eq('ip_address', ipAddress)
    .eq('is_active', true)
    .maybeSingle();

  if (!data) {
    return false;
  }

  if (data.expires_at && new Date(data.expires_at).getTime() <= Date.now()) {
    return false;
  }

  return true;
}

export async function recordSecurityStrikeAndTriage({
  ipAddress,
  scope,
  signal,
  userAgent,
}: SecurityStrikeInput): Promise<void> {
  if (!isTrackableClientIp(ipAddress) || scope === 'ai_alert_lock') {
    return;
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return;
  }

  // Ensure bot/timing failures without a prior rate-limit row still record a strike
  if (signal !== 'rate_limit_breach') {
    const rateKey = `rl:${scope}:${ipAddress}`;
    const { data: existing } = await admin
      .from('checkout_rate_limits')
      .select('strike_count')
      .eq('rate_key', rateKey)
      .maybeSingle();

    const nextStrikes = (existing?.strike_count ?? 0) + 1;
    await admin.from('checkout_rate_limits').upsert(
      {
        rate_key: rateKey,
        ip_address: ipAddress,
        scope,
        attempt_count: 1,
        strike_count: nextStrikes,
        last_blocked_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'rate_key' }
    );
  }

  const { data: scopeRows } = await admin
    .from('checkout_rate_limits')
    .select('scope, attempt_count, strike_count, last_blocked_at')
    .eq('ip_address', ipAddress)
    .order('updated_at', { ascending: false })
    .limit(10);

  const recentScopes = (scopeRows ?? []).map((row) => ({
    scope: row.scope ?? scope,
    attemptCount: row.attempt_count,
    strikeCount: row.strike_count,
    lastBlockedAt: row.last_blocked_at,
  }));

  const totalStrikes = Math.max(
    1,
    recentScopes.reduce((sum, row) => sum + row.strikeCount, 0)
  );

  const { systemPrompt, userPrompt } = buildIpThreatTriagePrompt({
    ipAddress,
    triggerScope: scope,
    signal,
    userAgent: userAgent ?? null,
    recentScopes,
    totalStrikes,
  });

  const aiResult = await generateValidatedAiJson({
    systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
    schema: ipThreatDecisionSchema,
    preferredProvider: 'gemini',
    temperature: 0.1,
  });

  const shouldBan = aiResult.ok
    ? aiResult.data.decision === 'ban'
    : totalStrikes >= 3;

  if (!shouldBan) {
    return;
  }

  const banHours = aiResult.ok ? aiResult.data.banHours : 24;
  const expiresAt =
    banHours !== null
      ? new Date(Date.now() + banHours * 60 * 60 * 1000).toISOString()
      : null;

  const reason = aiResult.ok
    ? aiResult.data.reason
    : `Auto-banned after ${totalStrikes} security strikes (${signal.replace('_', ' ')}).`;

  await admin.from('blocked_ips').upsert(
    {
      ip_address: ipAddress,
      reason,
      banned_by: aiResult.ok ? 'ai' : 'system',
      strikes: totalStrikes,
      is_active: true,
      banned_at: new Date().toISOString(),
      expires_at: expiresAt,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'ip_address' }
  );
}
