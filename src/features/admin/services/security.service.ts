import { isAllowlistedIp, normalizeClientIp } from '@/lib/security/ip';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import {
  approvePermanentBlockRecord,
  dismissPermanentProposalRecord,
  getSecurityRecords,
  unbanIpRecord,
  upsertBlockedIpRecord,
} from '@/features/admin/repositories/security.repository';
import type { AdminSecurityOverview } from '../types/security.types';

export async function getAdminSecurityOverview(): Promise<AdminSecurityOverview> {
  const { blockedIps, flaggedIps } = await getSecurityRecords();
  const nowMs = Date.now();

  const activeBansCount = blockedIps.filter(
    (entry) =>
      entry.isActive &&
      (!entry.expiresAt || new Date(entry.expiresAt).getTime() > nowMs)
  ).length;

  return { blockedIps, flaggedIps, activeBansCount };
}

export async function banIpAddress({
  ipAddress,
  reason,
  durationHours,
}: {
  ipAddress: string;
  reason: string;
  durationHours: number | null;
}) {
  const expiresAt =
    durationHours !== null
      ? new Date(Date.now() + durationHours * 60 * 60 * 1000).toISOString()
      : null;

  const ip = normalizeClientIp(ipAddress);
  if (await isOwnerTrustedIp(ip)) {
    throw new Error('That address belongs to the owner and cannot be blocked.');
  }
  await upsertBlockedIpRecord({ ipAddress: ip, reason, expiresAt });
  return { message: `Blocked ${ip}.` };
}

export async function unbanIpAddress(ipAddress: string) {
  const ip = normalizeClientIp(ipAddress);
  await unbanIpRecord(ip);
  return { message: `Unbanned ${ip} and reset its history.` };
}

export async function reviewPermanentBlock({
  ipAddress,
  decision,
}: {
  ipAddress: string;
  decision: 'approve' | 'dismiss';
}) {
  const ip = normalizeClientIp(ipAddress);
  if (decision === 'approve') {
    await approvePermanentBlockRecord(ip);
    return { message: `${ip} is now blocked permanently. Only you can unblock it.` };
  }
  await dismissPermanentProposalRecord(ip);
  return { message: `Kept ${ip} on its current temporary block.` };
}

async function isOwnerTrustedIp(ip: string): Promise<boolean> {
  if (isAllowlistedIp(ip)) return true;
  const admin = createSupabaseAdminClient();
  if (!admin) return false;
  const { data } = await admin
    .from('trusted_ips')
    .select('last_seen_at')
    .eq('ip_address', ip)
    .maybeSingle();
  return Boolean(data && Date.now() - new Date(data.last_seen_at).getTime() < 14 * 24 * 60 * 60 * 1000);
}
