'use client';

import { Ban } from 'lucide-react';
import type { RateLimitWatchEntry } from '../types/security.types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SecurityStrikesTableProps {
  flaggedIps: RateLimitWatchEntry[];
  onBanIp: (ip: string) => void;
}

export function SecurityStrikesTable({
  flaggedIps,
  onBanIp,
}: SecurityStrikesTableProps) {
  return (
    <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
      <Table containerClassName="max-h-[388px] overflow-y-auto">
        <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
          <TableRow className="border-sand-200 hover:bg-transparent">
            <TableHead className="px-4 text-xs font-bold text-ocean-900">IP Address</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Scope</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Attempts</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Strikes</TableHead>
            <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {flaggedIps.map((row) => (
            <TableRow key={row.rateKey} className="border-sand-100">
              <TableCell className="px-4 font-mono text-xs font-semibold text-ocean-950">
                {row.ipAddress}
              </TableCell>
              <TableCell>
                <Badge variant="sand">{row.scope}</Badge>
              </TableCell>
              <TableCell className="text-xs text-ocean-900/75">{row.attemptCount}</TableCell>
              <TableCell className="text-xs font-bold text-coral-600">
                {row.strikeCount}
              </TableCell>
              <TableCell className="px-4 text-right">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onBanIp(row.ipAddress)}
                >
                  <Ban className="h-3.5 w-3.5 text-coral-600" />
                  Ban IP
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
