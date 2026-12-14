'use client';

import dynamic from 'next/dynamic';
import { Plus } from 'lucide-react';
import type { CategoryInfo, CutOption, SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { SPECIES_SORT_OPTIONS, useSpeciesManager } from '../hooks/useSpeciesManager';
import { Button } from '@/components/ui/Button';
import { AdminFilterBar } from './AdminFilterBar';
import { SpeciesMobileList } from './SpeciesMobileList';
import { SpeciesTable } from './SpeciesTable';

const SpeciesFormDialog = dynamic(() =>
  import('./SpeciesFormDialog').then((m) => m.SpeciesFormDialog)
);

interface SpeciesManagerProps {
  speciesList: SpeciesInfo[];
  categories: CategoryInfo[];
  cutOptions: CutOption[];
}

export function SpeciesManager({
  speciesList,
  categories,
  cutOptions,
}: SpeciesManagerProps) {
  const {
    dialogOpen,
    setDialogOpen,
    editingSpecies,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    categoryFilterOptions,
    visibleSpecies,
    openCreate,
    openEdit,
  } = useSpeciesManager(speciesList, categories);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-ocean-950">
            Fish Species ({visibleSpecies.length})
          </h2>
          <p className="text-xs text-ocean-900/70">
            Manage catalog species, photos, descriptions, and allowed cut styles.
          </p>
        </div>
        <Button type="button" onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Add Species
        </Button>
      </div>

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search fish or local name..."
        filterValue={categoryFilter}
        onFilterChange={setCategoryFilter}
        filterOptions={categoryFilterOptions}
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={SPECIES_SORT_OPTIONS}
      />

      <SpeciesMobileList speciesList={visibleSpecies} onEdit={openEdit} />
      <SpeciesTable speciesList={visibleSpecies} onEdit={openEdit} />

      <SpeciesFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        species={editingSpecies}
        categories={categories}
        cutOptions={cutOptions}
      />
    </div>
  );
}
