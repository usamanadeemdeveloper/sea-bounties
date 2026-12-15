import { Unlock } from 'lucide-react';
import type { BlockedIpEntry } from '../types/security.types';
import { formatBanExpiry, isBanCurrentlyActive } from '../lib/securityFormatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import { PermanentBlockReview } from './PermanentBlockReview';

interface SecurityBlockedMobileCardProps {
  entry: BlockedIpEntry;
  now: number;
  unbanAction: (payload: FormData) => void;
  isUnbanPending: boolean;
  reviewAction: (payload: FormData) => void;
  isReviewPending: boolean;
}

export function SecurityBlockedMobileCard({
  entry,
  now,
  unbanAction,
  isUnbanPending,
  reviewAction,
  isReviewPending,
}: SecurityBlockedMobileCardProps) {
  const active = isBanCurrentlyActive(entry, now);

  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="min-w-0 truncate font-mono text-sm font-bold text-ocean-950">
            {entry.ipAddress}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <Badge variant="sand">{entry.bannedBy.toUpperCase()}</Badge>
            <Badge variant={active ? 'coral' : 'ocean'}>
              {active ? formatBanExpiry(entry.expiresAt, now) : 'Unbanned'}
            </Badge>
          </div>
        </div>

        <p className="wrap-break-word text-xs leading-relaxed text-ocean-900/75">
          {entry.reason}
        </p>

        <div className="flex items-center justify-between gap-2 text-xs text-ocean-900/65">
          <span>Level {entry.level || entry.strikes}</span>
        </div>

        {active && entry.permanentProposed && (
          <PermanentBlockReview
            ipAddress={entry.ipAddress}
            reviewAction={reviewAction}
            isPending={isReviewPending}
          />
        )}

        {active && (
          <form action={unbanAction}>
            <input type="hidden" name="ipAddress" value={entry.ipAddress} />
            <Button
              type="submit"
              variant="outline"
              disabled={isUnbanPending}
              className="h-11 w-full"
            >
              <Unlock className="h-4 w-4" />
              Unban IP
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
