'use client';

import type { BlockedIpEntry } from '../types/security.types';
import { SecurityBlockedMobileCard } from './SecurityBlockedMobileCard';

interface SecurityBlockedMobileListProps {
  blockedIps: BlockedIpEntry[];
  now: number;
  unbanAction: (payload: FormData) => void;
  isUnbanPending: boolean;
  reviewAction: (payload: FormData) => void;
  isReviewPending: boolean;
}

export function SecurityBlockedMobileList({
  blockedIps,
  now,
  unbanAction,
  isUnbanPending,
  reviewAction,
  isReviewPending,
}: SecurityBlockedMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {blockedIps.map((entry) => (
        <SecurityBlockedMobileCard
          key={entry.ipAddress}
          entry={entry}
          now={now}
          unbanAction={unbanAction}
          isUnbanPending={isUnbanPending}
          reviewAction={reviewAction}
          isReviewPending={isReviewPending}
        />
      ))}
    </div>
  );
}
