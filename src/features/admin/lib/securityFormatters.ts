import type { BlockedIpEntry } from '../types/security.types';

export function formatBanExpiry(expiresAt: string | null, now: number): string {
  if (!expiresAt) return 'Permanent';
  const ms = new Date(expiresAt).getTime() - now;
  if (ms <= 0) return 'Expired';
  const hours = Math.ceil(ms / (60 * 60 * 1000));
  return hours >= 24 ? `${Math.ceil(hours / 24)}d left` : `${hours}h left`;
}

export function isBanCurrentlyActive(entry: BlockedIpEntry, now: number): boolean {
  if (!entry.isActive) return false;
  if (!entry.expiresAt) return true;
  return new Date(entry.expiresAt).getTime() > now;
}
