'use client';

import { createSpeciesAction } from '../actions/species.action';
import { useAdminActionForm } from './useAdminActionForm';

export function useCreateSpeciesForm(onSuccess?: () => void) {
  return useAdminActionForm(createSpeciesAction, { onSuccess });
}
