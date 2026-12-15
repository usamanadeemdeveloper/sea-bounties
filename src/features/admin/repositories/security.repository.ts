import { toAppError } from '@/lib/errors/appError';
import { deleteWhere, getSupabaseClient, updateWhere, upsertRow } from '@/lib/supabase/query';
import type { BlockedIpEntry, RateLimitWatchEntry } from '../types/security.types';
import { SECURITY_TABLES } from './security.queries';

export async function getSecurityRecords(): Promise<{
  blockedIps: BlockedIpEntry[];
  flaggedIps: RateLimitWatchEntry[];
}> {
  const admin = await getSupabaseClient('admin');
  if (!admin) {
    return { blockedIps: [], flaggedIps: [] };
  }

  const [blockedRes, flaggedRes] = await Promise.all([
    admin
      .from(SECURITY_TABLES.blockedIps.table)
      .select(SECURITY_TABLES.blockedIps.select)
      .order(SECURITY_TABLES.blockedIps.orderBy, { ascending: false })
      .limit(SECURITY_TABLES.blockedIps.limit),
    admin
      .from(SECURITY_TABLES.rateLimits.table)
      .select(SECURITY_TABLES.rateLimits.select)
      .not('ip_address', 'is', null)
      .gt('strike_count', 0)
      .order(SECURITY_TABLES.rateLimits.orderBy, { ascending: false })
      .order(SECURITY_TABLES.rateLimits.secondaryOrderBy, { ascending: false })
      .limit(SECURITY_TABLES.rateLimits.limit),
  ]);

  if (blockedRes.error) {
    throw toAppError(blockedRes.error, 'getSecurityRecords:blockedIps');
  }
  if (flaggedRes.error) {
    throw toAppError(flaggedRes.error, 'getSecurityRecords:flaggedIps');
  }

  const blockedIps: BlockedIpEntry[] = (blockedRes.data ?? []).map((row) => ({
    ipAddress: row.ip_address,
    reason: row.reason,
    bannedBy: row.banned_by,
    strikes: row.strikes,
    isActive: row.is_active,
    bannedAt: row.banned_at,
    expiresAt: row.expires_at,
    level: row.level,
    permanentProposed: row.permanent_proposed,
  }));

  const flaggedIps: RateLimitWatchEntry[] = (flaggedRes.data ?? []).map((row) => ({
    rateKey: row.rate_key,
    ipAddress: row.ip_address ?? '',
    scope: row.scope ?? 'unknown',
    attemptCount: row.attempt_count,
    strikeCount: row.strike_count,
    lastBlockedAt: row.last_blocked_at,
    updatedAt: row.updated_at,
  }));

  return { blockedIps, flaggedIps };
}

export async function upsertBlockedIpRecord({
  ipAddress,
  reason,
  expiresAt,
}: {
  ipAddress: string;
  reason: string;
  expiresAt: string | null;
}) {
  const now = new Date().toISOString();
  await upsertRow({
    table: SECURITY_TABLES.blockedIps.table,
    values: {
      ip_address: ipAddress,
      reason,
      banned_by: 'admin',
      strikes: 1,
      is_active: true,
      banned_at: now,
      expires_at: expiresAt,
      permanent_proposed: false,
      updated_at: now,
    },
    onConflict: 'ip_address',
    client: 'server',
    context: 'upsertBlockedIpRecord',
  });
}

export async function unbanIpRecord(ipAddress: string) {
  const now = new Date().toISOString();

  await updateWhere({
    table: SECURITY_TABLES.blockedIps.table,
    values: {
      is_active: false,
      expires_at: now,
      permanent_proposed: false,
      level: 0,
      updated_at: now,
    },
    eq: { ip_address: ipAddress },
    client: 'server',
    context: 'unbanIpRecord:blockedIps',
  });

  // Forget the offense history so the ladder starts again from a plain warning.
  await deleteWhere({
    table: 'ip_offenses',
    eq: { ip_address: ipAddress },
    client: 'server',
    context: 'unbanIpRecord:offenses',
  });

  await updateWhere({
    table: SECURITY_TABLES.rateLimits.table,
    values: {
      strike_count: 0,
      attempt_count: 0,
      updated_at: now,
    },
    eq: { ip_address: ipAddress },
    client: 'server',
    context: 'unbanIpRecord:rateLimits',
  });
}

export async function approvePermanentBlockRecord(ipAddress: string) {
  const now = new Date().toISOString();
  await updateWhere({
    table: SECURITY_TABLES.blockedIps.table,
    values: {
      is_active: true,
      expires_at: null,
      banned_by: 'admin',
      level: 6,
      permanent_proposed: false,
      reason: 'Permanent block approved by the owner after repeated abuse.',
      updated_at: now,
    },
    eq: { ip_address: ipAddress },
    client: 'server',
    context: 'approvePermanentBlockRecord',
  });
}

export async function dismissPermanentProposalRecord(ipAddress: string) {
  await updateWhere({
    table: SECURITY_TABLES.blockedIps.table,
    values: { permanent_proposed: false, updated_at: new Date().toISOString() },
    eq: { ip_address: ipAddress },
    client: 'server',
    context: 'dismissPermanentProposalRecord',
  });
}
