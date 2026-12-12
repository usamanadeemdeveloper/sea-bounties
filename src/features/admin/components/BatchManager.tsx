'use client';

import { Anchor, Pencil } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CatchBatchItem, SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { formatPkr } from '@/lib/formatters/currency';
import { formatWeight } from '@/lib/formatters/weight';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AdminFilterBar } from './AdminFilterBar';
import { EditBatchDialog } from './EditBatchDialog';
import { LaunchBatchDialog } from './LaunchBatchDialog';

interface BatchManagerProps {
  batches: CatchBatchItem[];
  speciesList: SpeciesInfo[];
}

function getBatchStatus(batch: CatchBatchItem) {
  if (batch.isActive === false) {
    return { key: 'paused', label: 'Paused', variant: 'sand' as const };
  }
  if (batch.remainingGrams <= 0) {
    return { key: 'sold_out', label: 'Sold Out', variant: 'coral' as const };
  }
  return { key: 'live', label: 'Live', variant: 'ocean' as const };
}

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'live', label: 'Live Only' },
  { value: 'paused', label: 'Paused' },
  { value: 'sold_out', label: 'Sold Out' },
];

const SORT_OPTIONS = [
  { value: 'stock_asc', label: 'Sort: Low Stock First' },
  { value: 'price_desc', label: 'Sort: Price High–Low' },
  { value: 'price_asc', label: 'Sort: Price Low–High' },
  { value: 'name_asc', label: 'Sort: Name A–Z' },
];

export function BatchManager({ batches, speciesList }: BatchManagerProps) {
  const [editingBatch, setEditingBatch] = useState<CatchBatchItem | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('stock_asc');

  const visibleBatches = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = batches.filter((batch) => {
      const status = getBatchStatus(batch).key;
      if (statusFilter !== 'all' && status !== statusFilter) return false;
      if (!query) return true;
      return (
        batch.species.name.toLowerCase().includes(query) ||
        batch.species.localName.toLowerCase().includes(query) ||
        batch.harborSource.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'price_desc':
          return b.pricePerKgPkr - a.pricePerKgPkr;
        case 'price_asc':
          return a.pricePerKgPkr - b.pricePerKgPkr;
        case 'name_asc':
          return a.species.name.localeCompare(b.species.name);
        case 'stock_asc':
        default:
          return a.remainingGrams - b.remainingGrams;
      }
    });
  }, [batches, search, statusFilter, sortBy]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-ocean-950">
            Morning Batches ({visibleBatches.length})
          </h2>
          <p className="text-xs text-ocean-900/70">
            Update daily harbor stock, prices, or pause sold-out landings.
          </p>
        </div>
        <LaunchBatchDialog speciesList={speciesList} />
      </div>

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search fish or harbor..."
        filterValue={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={STATUS_FILTER_OPTIONS}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={SORT_OPTIONS}
      />

      {visibleBatches.length === 0 ? (
        <Card className="rounded-2xl border border-sand-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-ocean-950">No matching morning batches</p>
          <p className="mt-1 text-xs text-ocean-900/65">
            Try clearing your search/filter or tap Launch Batch to add today&apos;s catch.
          </p>
        </Card>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {visibleBatches.map((batch) => {
              const status = getBatchStatus(batch);
              const stockPercent =
                batch.totalGrams > 0
                  ? Math.min(100, Math.round((batch.remainingGrams / batch.totalGrams) * 100))
                  : 0;

              return (
                <Card
                  key={batch.batchId}
                  className="rounded-2xl border border-sand-200 bg-white shadow-sm"
                >
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-ocean-950">
                          {batch.species.name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ocean-900/65">
                          <Anchor className="h-3 w-3 shrink-0 text-ocean-600" />
                          {batch.harborSource}
                        </p>
                      </div>
                      <Badge variant={status.variant}>{status.label}</Badge>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ocean-900/70">
                          Remaining:{' '}
                          <strong className="text-ocean-950">
                            {formatWeight(batch.remainingGrams)}
                          </strong>{' '}
                          / {formatWeight(batch.totalGrams)}
                        </span>
                        <span className="font-bold text-ocean-900">
                          {formatPkr(batch.pricePerKgPkr)}/kg
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sand-100">
                        <div
                          className="h-full rounded-full bg-ocean-600 transition-all"
                          style={{ width: `${stockPercent}%` }}
                        />
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingBatch(batch)}
                      className="w-full"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit Stock &amp; Price
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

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
                {visibleBatches.map((batch) => {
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
                          onClick={() => setEditingBatch(batch)}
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
        </>
      )}

      <EditBatchDialog
        batch={editingBatch}
        onOpenChange={(open) => {
          if (!open) setEditingBatch(null);
        }}
      />
    </div>
  );
}
