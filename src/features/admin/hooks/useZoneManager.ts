'use client';

import { useCallback, useMemo, useState } from 'react';
import type { DeliveryZone } from '@/features/catalog/types/catalog.types';
import { updateZoneAction } from '../actions/zone.action';
import { useAdminActionForm } from './useAdminActionForm';
import { useCreateZoneForm } from './useCreateZoneForm';

export const ZONE_SORT_OPTIONS = [
  { value: 'name_asc', label: 'Sort: Name A–Z' },
  { value: 'fee_asc', label: 'Sort: Fee Low–High' },
  { value: 'active_first', label: 'Sort: Active First' },
];

export function useZoneManager(zones: DeliveryZone[]) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<DeliveryZone | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name_asc');

  const closeDialog = useCallback(() => setDialogOpen(false), []);
  const createForm = useCreateZoneForm(closeDialog);
  const editForm = useAdminActionForm(updateZoneAction, {
    onSuccess: closeDialog,
  });

  const isEditing = editing !== null;
  const activeForm = isEditing ? editForm : createForm;

  const visibleZones = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? zones.filter(
          (z) =>
            z.name.toLowerCase().includes(query) ||
            z.estimatedWindow.toLowerCase().includes(query)
        )
      : zones;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'fee_asc') return a.feePkr - b.feePkr;
      if (sortBy === 'active_first') {
        const aActive = a.isActive !== false;
        const bActive = b.isActive !== false;
        if (aActive !== bActive) return aActive ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [zones, search, sortBy]);

  const openCreate = useCallback(() => {
    setEditing(null);
    setDialogOpen(true);
  }, []);

  const openEdit = useCallback((zone: DeliveryZone) => {
    setEditing(zone);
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
    visibleZones,
    openCreate,
    openEdit,
    ...activeForm,
  };
}
