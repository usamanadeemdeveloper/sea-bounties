'use client';

import { createCutOptionAction } from '../actions/cut.action';
import { useAdminActionForm } from './useAdminActionForm';

export function useCreateCutForm(onSuccess?: () => void) {
  return useAdminActionForm(createCutOptionAction, { onSuccess });
}
