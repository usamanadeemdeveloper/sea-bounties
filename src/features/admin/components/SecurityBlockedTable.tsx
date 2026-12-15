'use client';

import { Unlock } from 'lucide-react';
import type { BlockedIpEntry } from '../types/security.types';
import { formatBanExpiry, isBanCurrentlyActive } from '../lib/securityFormatters';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/card';
import { PermanentBlockReview } from './PermanentBlockReview';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SecurityBlockedTableProps {
  blockedIps: BlockedIpEntry[];
  now: number;
  unbanAction: (payload: FormData) => void;
  isUnbanPending: boolean;
  reviewAction: (payload: FormData) => void;
  isReviewPending: boolean;
}

export function SecurityBlockedTable({
  blockedIps,
  now,
  unbanAction,
  isUnbanPending,
  reviewAction,
  isReviewPending,
}: SecurityBlockedTableProps) {
  return (
    <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
      <Table containerClassName="max-h-[388px] overflow-y-auto">
        <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
          <TableRow className="border-sand-200 hover:bg-transparent">
            <TableHead className="px-4 text-xs font-bold text-ocean-900">IP Address</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Source</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Reason</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Level</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
            <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {blockedIps.map((entry) => {
            const active = isBanCurrentlyActive(entry, now);
            return (
              <TableRow key={entry.ipAddress} className="border-sand-100">
                <TableCell className="px-4 font-mono text-xs font-semibold text-ocean-950">
                  {entry.ipAddress}
                </TableCell>
                <TableCell>
                  <Badge variant="sand">{entry.bannedBy.toUpperCase()}</Badge>
                </TableCell>
                <TableCell className="min-w-55 max-w-sm whitespace-normal wrap-break-word text-xs leading-relaxed text-ocean-900/80">
                  {entry.reason}
                  {active && entry.permanentProposed && (
                    <PermanentBlockReview
                      ipAddress={entry.ipAddress}
                      reviewAction={reviewAction}
                      isPending={isReviewPending}
                      className="mt-2"
                    />
                  )}
                </TableCell>
                <TableCell className="text-xs font-semibold text-ocean-950">
                  L{entry.level || entry.strikes}
                </TableCell>
                <TableCell>
                  <Badge variant={active ? 'coral' : 'ocean'}>
                    {active ? formatBanExpiry(entry.expiresAt, now) : 'Unbanned'}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 text-right">
                  {active ? (
                    <form action={unbanAction} className="inline-block">
                      <input type="hidden" name="ipAddress" value={entry.ipAddress} />
                      <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        disabled={isUnbanPending}
                      >
                        <Unlock className="h-3.5 w-3.5" />
                        Unban
                      </Button>
                    </form>
                  ) : (
                    <span className="text-xs text-ocean-900/50">—</span>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
