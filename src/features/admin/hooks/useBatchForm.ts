'use client';

import { updateBatchAction } from '../actions/batch.action';
import { useAdminActionForm } from './useAdminActionForm';

export function useBatchForm(onSuccess?: () => void) {
  return useAdminActionForm(updateBatchAction, { onSuccess });
}
