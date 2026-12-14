'use client';

import type { RateLimitWatchEntry } from '../types/security.types';
import { Card, CardContent } from '@/components/ui/card';
import { SecurityStrikesMobileList } from './SecurityStrikesMobileList';
import { SecurityStrikesTable } from './SecurityStrikesTable';

interface SecurityStrikesListProps {
  flaggedIps: RateLimitWatchEntry[];
  onBanIp: (ip: string) => void;
}

export function SecurityStrikesList({ flaggedIps, onBanIp }: SecurityStrikesListProps) {
  if (flaggedIps.length === 0) {
    return (
      <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
        <CardContent className="p-5 text-xs text-ocean-900/70">
          No suspicious rate-limit strikes recorded yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <SecurityStrikesMobileList flaggedIps={flaggedIps} onBanIp={onBanIp} />
      <SecurityStrikesTable flaggedIps={flaggedIps} onBanIp={onBanIp} />
    </div>
  );
}
