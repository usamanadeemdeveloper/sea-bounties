'use client';

import { Pencil } from 'lucide-react';
import type { DeliveryZone } from '@/features/catalog/types/catalog.types';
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

interface ZoneTableProps {
  zones: DeliveryZone[];
  onEdit: (zone: DeliveryZone) => void;
}

export function ZoneTable({ zones, onEdit }: ZoneTableProps) {
  return (
    <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
      <Table containerClassName="max-h-[388px] overflow-y-auto">
        <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
          <TableRow className="border-sand-200 hover:bg-transparent">
            <TableHead className="px-4 text-xs font-bold text-ocean-900">Zone</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Window</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Fee</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Free Above</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
            <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {zones.map((zone) => (
            <TableRow key={zone.id} className="border-sand-100">
              <TableCell className="px-4 font-semibold text-ocean-950">{zone.name}</TableCell>
              <TableCell className="text-xs text-ocean-900/75">{zone.estimatedWindow}</TableCell>
              <TableCell className="font-semibold text-ocean-950">
                {formatPkr(zone.feePkr)}
              </TableCell>
              <TableCell className="text-xs text-ocean-600">
                {zone.freeAbovePkr ? formatPkr(zone.freeAbovePkr) : '—'}
              </TableCell>
              <TableCell>
                <Badge variant={zone.isActive !== false ? 'ocean' : 'coral'}>
                  {zone.isActive !== false ? 'Active' : 'Paused'}
                </Badge>
              </TableCell>
              <TableCell className="px-4 text-right">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(zone)}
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
