'use client';

import { Pencil } from 'lucide-react';
import type { DeliverySlotOption } from '@/features/catalog/types/catalog.types';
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

interface DeliverySlotTableProps {
  slots: DeliverySlotOption[];
  onEdit: (slot: DeliverySlotOption) => void;
}

export function DeliverySlotTable({ slots, onEdit }: DeliverySlotTableProps) {
  return (
    <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
      <Table containerClassName="max-h-[225px] overflow-y-auto">
        <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
          <TableRow className="border-sand-200 hover:bg-transparent">
            <TableHead className="px-4 text-xs font-bold text-ocean-900">Time Slot</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
            <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {slots.map((slot) => (
            <TableRow key={slot.id} className="border-sand-100">
              <TableCell className="px-4 font-semibold text-ocean-950">
                {slot.label}
              </TableCell>
              <TableCell>
                <Badge variant={slot.isActive !== false ? 'ocean' : 'coral'}>
                  {slot.isActive !== false ? 'Active' : 'Paused'}
                </Badge>
              </TableCell>
              <TableCell className="px-4 text-right">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(slot)}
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
