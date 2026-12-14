'use client';

import { useCallback, useMemo, useState } from 'react';
import type { CategoryInfo, SpeciesInfo } from '@/features/catalog/types/catalog.types';

export const SPECIES_SORT_OPTIONS = [
  { value: 'name_asc', label: 'Sort: Name A–Z' },
  { value: 'cuts_desc', label: 'Sort: Most Cuts' },
];

export function useSpeciesManager(
  speciesList: SpeciesInfo[],
  categories: CategoryInfo[]
) {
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

  const openCreate = useCallback(() => {
    setEditingSpecies(null);
    setDialogOpen(true);
  }, []);

  const openEdit = useCallback((sp: SpeciesInfo) => {
    setEditingSpecies(sp);
    setDialogOpen(true);
  }, []);

  return {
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
  };
}
