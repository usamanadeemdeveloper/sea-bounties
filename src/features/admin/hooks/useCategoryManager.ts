'use client';

import { useCallback, useMemo, useState } from 'react';
import type { CategoryInfo } from '@/features/catalog/types/catalog.types';
import { updateCategoryAction } from '../actions/category.action';
import { useAdminActionForm } from './useAdminActionForm';
import { useCreateCategoryForm } from './useCreateCategoryForm';

export const CATEGORY_SORT_OPTIONS = [
  { value: 'name_asc', label: 'Sort: Name A–Z' },
  { value: 'active_first', label: 'Sort: Active First' },
];

export function useCategoryManager(categories: CategoryInfo[]) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryInfo | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name_asc');

  const closeDialog = useCallback(() => setDialogOpen(false), []);
  const createForm = useCreateCategoryForm(closeDialog);
  const editForm = useAdminActionForm(updateCategoryAction, {
    onSuccess: closeDialog,
  });

  const isEditing = editing !== null;
  const activeForm = isEditing ? editForm : createForm;

  const visibleCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? categories.filter(
          (c) =>
            c.name.toLowerCase().includes(query) ||
            c.description.toLowerCase().includes(query)
        )
      : categories;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'active_first' && a.isActive !== b.isActive) {
        return a.isActive ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [categories, search, sortBy]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setDialogOpen(true);
  }, []);

  const openEdit = useCallback((cat: CategoryInfo) => {
    setEditing(cat);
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
    visibleCategories,
    openCreate,
    openEdit,
    ...activeForm,
  };
}
