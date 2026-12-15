import type { IpBanActor } from '@/lib/supabase/database.types';

export interface BlockedIpEntry {
  ipAddress: string;
  reason: string;
  bannedBy: IpBanActor;
  strikes: number;
  isActive: boolean;
  bannedAt: string;
  expiresAt: string | null;
  /** Ladder level reached (3+ = timed blocks, 6 = permanent). */
  level: number;
  /** True when the system recommends a permanent block and is waiting for the owner. */
  permanentProposed: boolean;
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
