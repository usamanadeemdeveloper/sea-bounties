'use server';

import {
  createAdminPaymentMethod,
  updateAdminPaymentMethod,
} from '@/features/catalog/services/adminCatalog.service';
import { extractManualTranslations } from '@/lib/i18n/translateCatalogEntry';
import {
  parseCreatePaymentMethodForm,
  parseUpdatePaymentMethodForm,
} from '../lib/adminFormMappers';
import { runAdminMutation } from '../lib/runAdminMutation';
import type { AdminActionState } from '../schemas/admin.schema';

const PAYMENT_TRANSLATED_FIELDS = ['label', 'description', 'instructions'] as const;

export async function createPaymentMethodAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, PAYMENT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseCreatePaymentMethodForm(formData),
    demoMessage: (data) => `Demo mode: payment method "${data.label}" validated.`,
    execute: (data) => createAdminPaymentMethod(data, manualTranslations),
  });
}

export async function updatePaymentMethodAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, PAYMENT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => parseUpdatePaymentMethodForm(formData),
    demoMessage: (data) => `Demo mode: payment method "${data.label}" update validated.`,
    execute: (data) => updateAdminPaymentMethod(data, manualTranslations),
  });
}
