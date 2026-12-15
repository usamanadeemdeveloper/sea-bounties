'use client';

import { ShieldCheck } from 'lucide-react';
import type { BlockedIpEntry } from '../types/security.types';
import { Card, CardContent } from '@/components/ui/card';
import { SecurityBlockedMobileList } from './SecurityBlockedMobileList';
import { SecurityBlockedTable } from './SecurityBlockedTable';

interface SecurityBlockedListProps {
  blockedIps: BlockedIpEntry[];
  now: number;
  unbanAction: (payload: FormData) => void;
  isUnbanPending: boolean;
  reviewAction: (payload: FormData) => void;
  isReviewPending: boolean;
}

export function SecurityBlockedList({
  blockedIps,
  now,
  unbanAction,
  isUnbanPending,
  reviewAction,
  isReviewPending,
}: SecurityBlockedListProps) {
  if (blockedIps.length === 0) {
    return (
      <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
        <CardContent className="flex items-center gap-2.5 p-5 text-xs text-ocean-900/70">
          <ShieldCheck className="h-4 w-4 text-ocean-600" />
          No IPs are currently blocked.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <SecurityBlockedMobileList
        blockedIps={blockedIps}
        now={now}
        unbanAction={unbanAction}
        isUnbanPending={isUnbanPending}
        reviewAction={reviewAction}
        isReviewPending={isReviewPending}
      />
      <SecurityBlockedTable
        blockedIps={blockedIps}
        now={now}
        unbanAction={unbanAction}
        isUnbanPending={isUnbanPending}
        reviewAction={reviewAction}
        isReviewPending={isReviewPending}
      />
    </div>
  );
}
