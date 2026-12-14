'use server';

import {
  createAdminCategory,
  updateAdminCategory,
} from '@/features/catalog/services/adminCatalog.service';
import { extractManualTranslations } from '@/lib/i18n/translateCatalogEntry';
import {
  parseCreateCategoryForm,
  parseUpdateCategoryForm,
} from '../lib/adminFormMappers';
import { runAdminMutation } from '../lib/runAdminMutation';
import type { AdminActionState } from '../schemas/admin.schema';

const CATEGORY_TRANSLATED_FIELDS = ['name', 'description'] as const;

export async function createCategoryAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, CATEGORY_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseCreateCategoryForm(formData),
    demoMessage: (data) =>
      `Demo mode: "${data.name}" validated. Connect Supabase to persist categories.`,
    execute: (data) => createAdminCategory(data, manualTranslations),
  });
}

export async function updateCategoryAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, CATEGORY_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseUpdateCategoryForm(formData),
    demoMessage: (data) => `Demo mode: "${data.name}" update validated.`,
    execute: (data) => updateAdminCategory(data, manualTranslations),
  });
}
