'use client';

import { updateStoreSettingsAction } from '../actions/settings.action';
import { useAdminActionForm } from './useAdminActionForm';

export function useStoreSettingsForm(onSuccess?: () => void) {
  return useAdminActionForm(updateStoreSettingsAction, { onSuccess });
}
