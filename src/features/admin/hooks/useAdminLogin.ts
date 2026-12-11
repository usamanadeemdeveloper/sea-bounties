'use client';

import { useActionState } from 'react';
import { loginAdminAction } from '../actions/auth.action';
import type { AdminActionState } from '../schemas/admin.schema';

const INITIAL_STATE: AdminActionState = { status: 'idle' };

export function useAdminLogin() {
  const [state, formAction, isPending] = useActionState(loginAdminAction, INITIAL_STATE);
  return { state, formAction, isPending };
}
