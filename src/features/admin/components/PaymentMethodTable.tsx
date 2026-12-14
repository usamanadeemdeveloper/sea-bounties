'use client';

import { Pencil } from 'lucide-react';
import type { PaymentMethodOption } from '@/features/catalog/types/catalog.types';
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

interface PaymentMethodTableProps {
  paymentMethods: PaymentMethodOption[];
  onEdit: (method: PaymentMethodOption) => void;
}

export function PaymentMethodTable({
  paymentMethods,
  onEdit,
}: PaymentMethodTableProps) {
  return (
    <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
      <Table containerClassName="max-h-[388px] overflow-y-auto">
        <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
          <TableRow className="border-sand-200 hover:bg-transparent">
            <TableHead className="px-4 text-xs font-bold text-ocean-900">Method</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Account / IBAN</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Verification</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
            <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {paymentMethods.map((pm) => (
            <TableRow key={pm.id} className="border-sand-100">
              <TableCell className="px-4">
                <div className="font-semibold text-ocean-950">{pm.label}</div>
                {pm.description && (
                  <div className="text-xs text-ocean-900/65">{pm.description}</div>
                )}
              </TableCell>
              <TableCell className="text-xs text-ocean-900">
                {pm.accountNumber ? (
                  <div>
                    {pm.accountTitle && (
                      <div className="font-semibold text-ocean-950">{pm.accountTitle}</div>
                    )}
                    <div className="font-mono text-ocean-900/75">{pm.accountNumber}</div>
                  </div>
                ) : (
                  <span className="text-ocean-900/50">—</span>
                )}
              </TableCell>
              <TableCell>
                <Badge variant={pm.requiresProof ? 'ocean' : 'sand'}>
                  {pm.requiresProof ? 'AI Receipt Check' : 'Pay on Delivery'}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge variant={pm.isActive !== false ? 'ocean' : 'coral'}>
                  {pm.isActive !== false ? 'Active' : 'Paused'}
                </Badge>
              </TableCell>
              <TableCell className="px-4 text-right">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(pm)}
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
