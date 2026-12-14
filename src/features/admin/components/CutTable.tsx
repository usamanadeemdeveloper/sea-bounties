'use client';

import { Pencil } from 'lucide-react';
import type { CutOption } from '@/features/catalog/types/catalog.types';
import { formatPkr } from '@/lib/formatters/currency';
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

interface CutTableProps {
  cutOptions: CutOption[];
  onEdit: (cut: CutOption) => void;
}

export function CutTable({ cutOptions, onEdit }: CutTableProps) {
  return (
    <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
      <Table containerClassName="max-h-[388px] overflow-y-auto">
        <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
          <TableRow className="border-sand-200 hover:bg-transparent">
            <TableHead className="px-4 text-xs font-bold text-ocean-900">Cut Style</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Description</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Fee / kg</TableHead>
            <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cutOptions.map((cut) => (
            <TableRow key={cut.id} className="border-sand-100">
              <TableCell className="px-4 font-semibold text-ocean-950">{cut.label}</TableCell>
              <TableCell className="max-w-sm truncate text-xs text-ocean-900/75">
                {cut.description}
              </TableCell>
              <TableCell>
                <Badge variant="ocean">
                  {cut.feePerKgPkr === 0 ? 'Included' : `+${formatPkr(cut.feePerKgPkr)}`}
                </Badge>
              </TableCell>
              <TableCell className="px-4 text-right">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(cut)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
