'use server';

import {
  createAdminBatch,
  updateAdminBatch,
} from '@/features/catalog/services/adminCatalog.service';
import {
  parseCreateBatchForm,
  parseUpdateBatchForm,
} from '../lib/adminFormMappers';
import { runAdminMutation } from '../lib/runAdminMutation';
import type { AdminActionState } from '../schemas/admin.schema';

export async function createBatchAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => parseCreateBatchForm(formData),
    demoMessage: () => 'Demo mode: new morning batch validated. Connect Supabase to persist.',
    execute: (data) => createAdminBatch(data),
  });
}

export async function updateBatchAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => parseUpdateBatchForm(formData),
    demoMessage: () => 'Demo mode: connect Supabase in .env.local to persist morning catch updates.',
    execute: (data) => updateAdminBatch(data),
  });
}
