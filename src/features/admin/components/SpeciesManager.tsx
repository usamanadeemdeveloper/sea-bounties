'use client';

import { Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CategoryInfo, CutOption, SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import { ImageLightbox } from '@/components/ui/ImageLightbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AdminFilterBar } from './AdminFilterBar';
import { SpeciesFormDialog } from './SpeciesFormDialog';

interface SpeciesManagerProps {
  speciesList: SpeciesInfo[];
  categories: CategoryInfo[];
  cutOptions: CutOption[];
}

const SORT_OPTIONS = [
  { value: 'name_asc', label: 'Sort: Name A–Z' },
  { value: 'cuts_desc', label: 'Sort: Most Cuts' },
];

export function SpeciesManager({
  speciesList,
  categories,
  cutOptions,
}: SpeciesManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSpecies, setEditingSpecies] = useState<SpeciesInfo | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name_asc');

  const categoryFilterOptions = useMemo(
    () => [
      { value: 'all', label: 'All Categories' },
      ...categories.map((c) => ({ value: c.slug, label: c.name })),
    ],
    [categories]
  );

  const visibleSpecies = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = speciesList.filter((sp) => {
      if (categoryFilter !== 'all' && sp.category !== categoryFilter) return false;
      if (!query) return true;
      return (
        sp.name.toLowerCase().includes(query) ||
        sp.localName.toLowerCase().includes(query) ||
        sp.originWaters.toLowerCase().includes(query)
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'cuts_desc') {
        return (b.allowedCutIds?.length ?? 0) - (a.allowedCutIds?.length ?? 0);
      }
      return a.name.localeCompare(b.name);
    });
  }, [speciesList, search, categoryFilter, sortBy]);

  const openCreate = () => {
    setEditingSpecies(null);
    setDialogOpen(true);
  };

  const openEdit = (sp: SpeciesInfo) => {
    setEditingSpecies(sp);
    setDialogOpen(true);
  };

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
        sortOptions={SORT_OPTIONS}
      />

      <div className="space-y-3 md:hidden">
        {visibleSpecies.map((sp) => (
          <Card
            key={sp.id}
            className="rounded-2xl border border-sand-200 bg-white shadow-sm"
          >
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center gap-3">
                <ImageLightbox
                  src={sp.imageUrl}
                  alt={sp.name}
                  compact
                  sizes="56px"
                  className="h-14 w-14 shrink-0 rounded-xl border border-sand-200 bg-sand-100"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-ocean-950">{sp.name}</p>
                  <p className="truncate text-xs text-ocean-900/65">{sp.localName}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <Badge variant="ocean">{sp.categoryName}</Badge>
                    <Badge variant="sand">{sp.allowedCutIds?.length ?? 1} cuts</Badge>
                  </div>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openEdit(sp)}
                className="w-full"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Species
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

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
            {visibleSpecies.map((sp) => (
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
                    onClick={() => openEdit(sp)}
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
