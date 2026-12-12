import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import type { IpBanActor } from '@/lib/supabase/database.types';

export interface BlockedIpEntry {
  ipAddress: string;
  reason: string;
  bannedBy: IpBanActor;
  strikes: number;
  isActive: boolean;
  bannedAt: string;
  expiresAt: string | null;
}

export interface RateLimitWatchEntry {
  rateKey: string;
  ipAddress: string;
  scope: string;
  attemptCount: number;
  strikeCount: number;
  lastBlockedAt: string | null;
  updatedAt: string;
}

export interface AdminSecurityOverview {
  blockedIps: BlockedIpEntry[];
  flaggedIps: RateLimitWatchEntry[];
  activeBansCount: number;
}

export async function getAdminSecurityOverview(): Promise<AdminSecurityOverview> {
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return { blockedIps: [], flaggedIps: [], activeBansCount: 0 };
  }

  const [blockedRes, flaggedRes] = await Promise.all([
    admin
      .from('blocked_ips')
      .select('ip_address, reason, banned_by, strikes, is_active, banned_at, expires_at')
      .order('banned_at', { ascending: false })
      .limit(100),
    admin
      .from('checkout_rate_limits')
      .select('rate_key, ip_address, scope, attempt_count, strike_count, last_blocked_at, updated_at')
      .not('ip_address', 'is', null)
      .gt('strike_count', 0)
      .order('strike_count', { ascending: false })
      .order('updated_at', { ascending: false })
      .limit(100),
  ]);

  const nowMs = Date.now();
  const blockedIps: BlockedIpEntry[] = (blockedRes.data ?? []).map((row) => ({
    ipAddress: row.ip_address,
    reason: row.reason,
    bannedBy: row.banned_by,
    strikes: row.strikes,
    isActive: row.is_active,
    bannedAt: row.banned_at,
    expiresAt: row.expires_at,
  }));

  const activeBansCount = blockedIps.filter(
    (entry) =>
      entry.isActive &&
      (!entry.expiresAt || new Date(entry.expiresAt).getTime() > nowMs)
  ).length;

  const flaggedIps: RateLimitWatchEntry[] = (flaggedRes.data ?? []).map((row) => ({
    rateKey: row.rate_key,
    ipAddress: row.ip_address ?? '',
    scope: row.scope ?? 'unknown',
    attemptCount: row.attempt_count,
    strikeCount: row.strike_count,
    lastBlockedAt: row.last_blocked_at,
    updatedAt: row.updated_at,
  }));

  return { blockedIps, flaggedIps, activeBansCount };
}
