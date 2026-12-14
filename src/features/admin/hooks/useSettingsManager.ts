'use client';

import { useCallback, useState } from 'react';
import type { DeliverySlotOption } from '@/features/catalog/types/catalog.types';
import { updateDeliverySlotAction } from '../actions/settings.action';
import { useAdminActionForm } from './useAdminActionForm';
import { useCreateSlotForm } from './useCreateSlotForm';
import { useStoreSettingsForm } from './useStoreSettingsForm';

export function useSettingsManager() {
  const [slotDialogOpen, setSlotDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<DeliverySlotOption | null>(null);

  const closeSlotDialog = useCallback(() => setSlotDialogOpen(false), []);

  const settingsForm = useStoreSettingsForm();
  const createSlotForm = useCreateSlotForm(closeSlotDialog);
  const editSlotForm = useAdminActionForm(updateDeliverySlotAction, {
    onSuccess: closeSlotDialog,
  });

  const isEditingSlot = editingSlot !== null;
  const slotForm = isEditingSlot ? editSlotForm : createSlotForm;

  const openCreateSlot = useCallback(() => {
    setEditingSlot(null);
    setSlotDialogOpen(true);
  }, []);

  const openEditSlot = useCallback((slot: DeliverySlotOption) => {
    setEditingSlot(slot);
    setSlotDialogOpen(true);
  }, []);

  return {
    slotDialogOpen,
    setSlotDialogOpen,
    editingSlot,
    isEditingSlot,
    settingsForm,
    slotForm,
    openCreateSlot,
    openEditSlot,
  };
}
