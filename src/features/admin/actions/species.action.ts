'use server';

import {
  createAdminSpecies,
  updateAdminSpecies,
} from '@/features/catalog/services/adminSpecies.service';
import { extractManualTranslations } from '@/lib/i18n/translateCatalogEntry';
import {
  parseCreateSpeciesForm,
  parseUpdateSpeciesForm,
} from '../lib/adminFormMappers';
import { runAdminMutation } from '../lib/runAdminMutation';
import type { AdminActionState } from '../schemas/admin.schema';

const SPECIES_TRANSLATED_FIELDS = [
  'name',
  'localName',
  'originWaters',
  'tasteProfile',
  'description',
] as const;

export async function createSpeciesAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, SPECIES_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseCreateSpeciesForm(formData),
    demoMessage: (data) =>
      `Demo mode: "${data.name}" validated. Connect Supabase to persist new species.`,
    execute: (data) => createAdminSpecies(data, manualTranslations),
  });
}

export async function updateSpeciesAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, SPECIES_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseUpdateSpeciesForm(formData),
    demoMessage: (data) => `Demo mode: "${data.name}" update validated.`,
    execute: (data) => updateAdminSpecies(data, manualTranslations),
  });
}
