'use client';

import { Pencil } from 'lucide-react';
import type { CatchBatchItem } from '@/features/catalog/types/catalog.types';
import { formatPkr } from '@/lib/formatters/currency';
import { formatWeight } from '@/lib/formatters/weight';
import { getBatchStatus } from '../lib/batchFormatters';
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

interface BatchTableProps {
  batches: CatchBatchItem[];
  onEdit: (batch: CatchBatchItem) => void;
}

export function BatchTable({ batches, onEdit }: BatchTableProps) {
  return (
    <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
      <Table containerClassName="max-h-[388px] overflow-y-auto">
        <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
          <TableRow className="border-sand-200 hover:bg-transparent">
            <TableHead className="px-4 text-xs font-bold text-ocean-900">Fish Species</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Harbor</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Price / kg</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Remaining</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
            <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {batches.map((batch) => {
            const status = getBatchStatus(batch);
            return (
              <TableRow key={batch.batchId} className="border-sand-100">
                <TableCell className="px-4 font-semibold text-ocean-950">
                  <div>{batch.species.name}</div>
                  <div className="text-xs font-normal text-ocean-900/60">
                    {batch.species.localName}
                  </div>
                </TableCell>
                <TableCell className="text-xs text-ocean-900/80">
                  {batch.harborSource}
                </TableCell>
                <TableCell className="font-semibold text-ocean-950">
                  {formatPkr(batch.pricePerKgPkr)}
                </TableCell>
                <TableCell className="text-xs text-ocean-900">
                  <span className="font-semibold">{formatWeight(batch.remainingGrams)}</span>
                  <span className="text-ocean-900/55">
                    {' '}
                    / {formatWeight(batch.totalGrams)}
                  </span>
                </TableCell>
                <TableCell>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </TableCell>
                <TableCell className="px-4 text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(batch)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
