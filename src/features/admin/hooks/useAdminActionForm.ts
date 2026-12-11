'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useToast } from '@/components/ui/ToastContext';
import type { AdminActionState } from '../schemas/admin.schema';

const INITIAL_STATE: AdminActionState = { status: 'idle' };

type AdminServerAction = (
  prevState: AdminActionState,
  formData: FormData
) => Promise<AdminActionState>;

interface UseAdminActionFormOptions {
  onSuccess?: () => void;
}

export function useAdminActionForm(
  action: AdminServerAction,
  options?: UseAdminActionFormOptions
) {
  const [state, formAction, isPending] = useActionState(action, INITIAL_STATE);
  const { showToast } = useToast();
  const lastStateRef = useRef<AdminActionState>(INITIAL_STATE);
  const onSuccessRef = useRef(options?.onSuccess);

  useEffect(() => {
    onSuccessRef.current = options?.onSuccess;
  }, [options?.onSuccess]);

  useEffect(() => {
    if (state === lastStateRef.current) return;
    lastStateRef.current = state;

    if (state.message && (state.status === 'success' || state.status === 'error')) {
      showToast(state.message, state.status);
    }

    if (state.status === 'success') {
      onSuccessRef.current?.();
    }
  }, [state, showToast]);

  return { state, formAction, isPending };
}
