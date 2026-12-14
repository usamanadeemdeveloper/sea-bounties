'use server';

import {
  createAdminDeliverySlot,
  updateAdminDeliverySlot,
  updateAdminStoreSettings,
} from '@/features/catalog/services/adminCatalog.service';
import { extractManualTranslations } from '@/lib/i18n/translateCatalogEntry';
import {
  parseCreateDeliverySlotForm,
  parseUpdateDeliverySlotForm,
  parseUpdateStoreSettingsForm,
} from '../lib/adminFormMappers';
import { runAdminMutation } from '../lib/runAdminMutation';
import type { AdminActionState } from '../schemas/admin.schema';

const SLOT_TRANSLATED_FIELDS = ['label'] as const;

export async function createDeliverySlotAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, SLOT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseCreateDeliverySlotForm(formData),
    demoMessage: (data) => `Demo mode: slot "${data.label}" validated.`,
    execute: (data) => createAdminDeliverySlot(data, manualTranslations),
  });
}

export async function updateDeliverySlotAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, SLOT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseUpdateDeliverySlotForm(formData),
    demoMessage: (data) => `Demo mode: slot "${data.label}" update validated.`,
    execute: (data) => updateAdminDeliverySlot(data, manualTranslations),
  });
}

export async function updateStoreSettingsAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => parseUpdateStoreSettingsForm(formData),
    demoMessage: () => 'Demo mode: harbor settings validated.',
    execute: (data) => updateAdminStoreSettings(data),
  });
}
