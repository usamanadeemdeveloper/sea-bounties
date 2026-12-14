'use client';

import type { CatchBatchItem, SpeciesInfo } from '@/features/catalog/types/catalog.types';
import {
  BATCH_SORT_OPTIONS,
  BATCH_STATUS_FILTER_OPTIONS,
  useBatchManager,
} from '../hooks/useBatchManager';
import { Card } from '@/components/ui/card';
import { AdminFilterBar } from './AdminFilterBar';
import { BatchMobileList } from './BatchMobileList';
import { BatchTable } from './BatchTable';
import { EditBatchDialog } from './EditBatchDialog';
import { LaunchBatchDialog } from './LaunchBatchDialog';

interface BatchManagerProps {
  batches: CatchBatchItem[];
  speciesList: SpeciesInfo[];
}

export function BatchManager({ batches, speciesList }: BatchManagerProps) {
  const {
    editingBatch,
    setEditingBatch,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    visibleBatches,
    handleEditDialogOpenChange,
  } = useBatchManager(batches);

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
        filterOptions={BATCH_STATUS_FILTER_OPTIONS}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={BATCH_SORT_OPTIONS}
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
          <BatchMobileList batches={visibleBatches} onEdit={setEditingBatch} />
          <BatchTable batches={visibleBatches} onEdit={setEditingBatch} />
        </>
      )}

      <EditBatchDialog
        batch={editingBatch}
        onOpenChange={handleEditDialogOpenChange}
      />
    </div>
  );
}
