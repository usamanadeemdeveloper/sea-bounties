'use server';

import {
  createAdminCutOption,
  updateAdminCutOption,
} from '@/features/catalog/services/adminCatalog.service';
import { extractManualTranslations } from '@/lib/i18n/translateCatalogEntry';
import {
  parseCreateCutForm,
  parseUpdateCutForm,
} from '../lib/adminFormMappers';
import { runAdminMutation } from '../lib/runAdminMutation';
import type { AdminActionState } from '../schemas/admin.schema';

const CUT_TRANSLATED_FIELDS = ['label', 'description'] as const;

export async function createCutOptionAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, CUT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseCreateCutForm(formData),
    demoMessage: (data) =>
      `Demo mode: "${data.label}" validated. Connect Supabase to persist cut styles.`,
    execute: (data) => createAdminCutOption(data, manualTranslations),
  });
}

export async function updateCutOptionAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, CUT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseUpdateCutForm(formData),
    demoMessage: (data) => `Demo mode: "${data.label}" update validated.`,
    execute: (data) => updateAdminCutOption(data, manualTranslations),
  });
}
