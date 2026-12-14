'use client';

import { useCallback, useState } from 'react';
import type { PaymentMethodOption } from '@/features/catalog/types/catalog.types';
import {
  createPaymentMethodAction,
  updatePaymentMethodAction,
} from '../actions/paymentMethod.action';
import { useAdminActionForm } from './useAdminActionForm';

export function usePaymentMethodManager() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PaymentMethodOption | null>(null);
  const [requiresProof, setRequiresProof] = useState(true);

  const closeDialog = useCallback(() => setDialogOpen(false), []);

  const createForm = useAdminActionForm(createPaymentMethodAction, {
    onSuccess: closeDialog,
  });
  const editForm = useAdminActionForm(updatePaymentMethodAction, {
    onSuccess: closeDialog,
  });

  const isEditing = editing !== null;
  const isCod = editing?.slug === 'cod';
  const effectiveRequiresProof = isCod ? false : requiresProof;
  const activeForm = isEditing ? editForm : createForm;

  const openCreate = useCallback(() => {
    setEditing(null);
    setRequiresProof(true);
    setDialogOpen(true);
  }, []);

  const openEdit = useCallback((pm: PaymentMethodOption) => {
    setEditing(pm);
    setRequiresProof(pm.requiresProof);
    setDialogOpen(true);
  }, []);

  return {
    dialogOpen,
    setDialogOpen,
    editing,
    isEditing,
    isCod,
    effectiveRequiresProof,
    setRequiresProof,
    activeForm,
    openCreate,
    openEdit,
  };
}
