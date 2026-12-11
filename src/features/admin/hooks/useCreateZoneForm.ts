'use client';

import { createZoneAction } from '../actions/zone.action';
import { useAdminActionForm } from './useAdminActionForm';

export function useCreateZoneForm(onSuccess?: () => void) {
  return useAdminActionForm(createZoneAction, { onSuccess });
}
