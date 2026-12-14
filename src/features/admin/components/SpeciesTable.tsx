'use client';

import { Pencil } from 'lucide-react';
import type { SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/card';
import { ImageLightbox } from '@/components/ui/ImageLightbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SpeciesTableProps {
  speciesList: SpeciesInfo[];
  onEdit: (species: SpeciesInfo) => void;
}

export function SpeciesTable({ speciesList, onEdit }: SpeciesTableProps) {
  return (
    <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
      <Table containerClassName="max-h-[388px] overflow-y-auto">
        <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
          <TableRow className="border-sand-200 hover:bg-transparent">
            <TableHead className="px-4 text-xs font-bold text-ocean-900">Species</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Category</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Waters</TableHead>
            <TableHead className="text-xs font-bold text-ocean-900">Cuts</TableHead>
            <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
              Action
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {speciesList.map((sp) => (
            <TableRow key={sp.id} className="border-sand-100">
              <TableCell className="px-4">
                <div className="flex items-center gap-3">
                  <ImageLightbox
                    src={sp.imageUrl}
                    alt={sp.name}
                    compact
                    sizes="40px"
                    className="h-10 w-10 shrink-0 rounded-lg border border-sand-200 bg-sand-100"
                  />
                  <div>
                    <p className="font-semibold text-ocean-950">{sp.name}</p>
                    <p className="text-xs text-ocean-900/60">{sp.localName}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="ocean">{sp.categoryName}</Badge>
              </TableCell>
              <TableCell className="text-xs text-ocean-900/75">{sp.originWaters}</TableCell>
              <TableCell className="text-xs font-semibold text-ocean-900">
                {sp.allowedCutIds?.length ?? 1} styles
              </TableCell>
              <TableCell className="px-4 text-right">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(sp)}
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
