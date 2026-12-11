'use client';

import { createBatchAction } from '../actions/batch.action';
import { useAdminActionForm } from './useAdminActionForm';

export function useCreateBatchForm(onSuccess?: () => void) {
  return useAdminActionForm(createBatchAction, { onSuccess });
}
