'use client';

import { useCallback, useMemo, useState } from 'react';
import type { CutOption } from '@/features/catalog/types/catalog.types';
import { updateCutOptionAction } from '../actions/cut.action';
import { useAdminActionForm } from './useAdminActionForm';
import { useCreateCutForm } from './useCreateCutForm';

export const CUT_SORT_OPTIONS = [
  { value: 'fee_asc', label: 'Sort: Fee Low–High' },
  { value: 'fee_desc', label: 'Sort: Fee High–Low' },
  { value: 'name_asc', label: 'Sort: Name A–Z' },
];

export function useCutManager(cutOptions: CutOption[]) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CutOption | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('fee_asc');

  const closeDialog = useCallback(() => setDialogOpen(false), []);
  const createForm = useCreateCutForm(closeDialog);
  const editForm = useAdminActionForm(updateCutOptionAction, {
    onSuccess: closeDialog,
  });

  const isEditing = editing !== null;
  const activeForm = isEditing ? editForm : createForm;

  const visibleCuts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? cutOptions.filter(
          (c) =>
            c.label.toLowerCase().includes(query) ||
            c.description.toLowerCase().includes(query)
        )
      : cutOptions;

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'fee_desc':
          return b.feePerKgPkr - a.feePerKgPkr;
        case 'name_asc':
          return a.label.localeCompare(b.label);
        case 'fee_asc':
        default:
          return a.feePerKgPkr - b.feePerKgPkr;
      }
    });
  }, [cutOptions, search, sortBy]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setDialogOpen(true);
  }, []);

  const openEdit = useCallback((cut: CutOption) => {
    setEditing(cut);
    setDialogOpen(true);
  }, []);

  return {
    dialogOpen,
    setDialogOpen,
    editing,
    isEditing,
    search,
    setSearch,
    sortBy,
    setSortBy,
    visibleCuts,
    openCreate,
    openEdit,
    ...activeForm,
  };
}
