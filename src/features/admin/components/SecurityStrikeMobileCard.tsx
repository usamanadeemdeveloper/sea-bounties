import { Ban } from 'lucide-react';
import type { RateLimitWatchEntry } from '../types/security.types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';

interface SecurityStrikeMobileCardProps {
  entry: RateLimitWatchEntry;
  onBanIp: (ip: string) => void;
}

export function SecurityStrikeMobileCard({
  entry,
  onBanIp,
}: SecurityStrikeMobileCardProps) {
  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate font-mono text-sm font-bold text-ocean-950">
            {entry.ipAddress}
          </span>
          <Badge variant="sand" className="shrink-0">
            {entry.scope}
          </Badge>
        </div>

        <p className="text-xs text-ocean-900/75">
          {entry.attemptCount} attempts ·{' '}
          <span className="font-bold text-coral-600">{entry.strikeCount} strikes</span>
        </p>

        <Button
          type="button"
          variant="outline"
          onClick={() => onBanIp(entry.ipAddress)}
          className="h-11 w-full"
        >
          <Ban className="h-4 w-4 text-coral-600" />
          Ban IP
        </Button>
      </CardContent>
    </Card>
  );
}
