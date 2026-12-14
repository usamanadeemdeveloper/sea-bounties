import {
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

  await upsertBlockedIpRecord({ ipAddress, reason, expiresAt });
  return { message: `Blocked IP ${ipAddress}.` };
}

export async function unbanIpAddress(ipAddress: string) {
  await unbanIpRecord(ipAddress);
  return { message: `Unbanned IP ${ipAddress} and reset strikes.` };
}
