'use client';

import { createDeliverySlotAction } from '../actions/settings.action';
import { useAdminActionForm } from './useAdminActionForm';

export function useCreateSlotForm(onSuccess?: () => void) {
  return useAdminActionForm(createDeliverySlotAction, { onSuccess });
}
