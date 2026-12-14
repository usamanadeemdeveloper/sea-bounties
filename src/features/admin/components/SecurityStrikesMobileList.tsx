'use client';

import type { RateLimitWatchEntry } from '../types/security.types';
import { SecurityStrikeMobileCard } from './SecurityStrikeMobileCard';

interface SecurityStrikesMobileListProps {
  flaggedIps: RateLimitWatchEntry[];
  onBanIp: (ip: string) => void;
}

export function SecurityStrikesMobileList({
  flaggedIps,
  onBanIp,
}: SecurityStrikesMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {flaggedIps.map((row) => (
        <SecurityStrikeMobileCard key={row.rateKey} entry={row} onBanIp={onBanIp} />
      ))}
    </div>
  );
}
