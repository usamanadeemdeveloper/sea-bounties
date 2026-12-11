'use client';

import { updateOrderStatusAction } from '../actions/orderStatus.action';
import { useAdminActionForm } from './useAdminActionForm';

export function useOrderStatusForm(onSuccess?: () => void) {
  return useAdminActionForm(updateOrderStatusAction, { onSuccess });
}
