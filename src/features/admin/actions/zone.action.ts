'use server';

import {
  createAdminDeliveryZone,
  updateAdminDeliveryZone,
} from '@/features/catalog/services/adminCatalog.service';
import { extractManualTranslations } from '@/lib/i18n/translateCatalogEntry';
import {
  parseCreateZoneForm,
  parseUpdateZoneForm,
} from '../lib/adminFormMappers';
import { runAdminMutation } from '../lib/runAdminMutation';
import type { AdminActionState } from '../schemas/admin.schema';

const ZONE_TRANSLATED_FIELDS = ['name', 'estimatedWindow'] as const;

export async function createZoneAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, ZONE_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseCreateZoneForm(formData),
    demoMessage: (data) =>
      `Demo mode: "${data.name}" validated. Connect Supabase to persist zones.`,
    execute: (data) => createAdminDeliveryZone(data, manualTranslations),
  });
}

export async function updateZoneAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, ZONE_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseUpdateZoneForm(formData),
    demoMessage: (data) => `Demo mode: "${data.name}" update validated.`,
    execute: (data) => updateAdminDeliveryZone(data, manualTranslations),
  });
}
