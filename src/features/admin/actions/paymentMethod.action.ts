'use server';

import { toSlug } from '@/lib/formatters/slug';
import {
  extractManualTranslations,
  translateCatalogEntry,
} from '@/lib/i18n/translateCatalogEntry';
import {
  createPaymentMethodSchema,
  updatePaymentMethodSchema,
  type AdminActionState,
} from '../schemas/admin.schema';
import { runAdminMutation } from '../lib/runAdminMutation';

const PAYMENT_TRANSLATED_FIELDS = ['label', 'description', 'instructions'] as const;

export async function createPaymentMethodAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, PAYMENT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => {
      const label = String(formData.get('label') ?? '');
      const rawSlug = String(formData.get('slug') ?? '').trim();
      const parsed = createPaymentMethodSchema.safeParse({
        label,
        slug: rawSlug || toSlug(label, '_'),
        description: String(formData.get('description') ?? '') || undefined,
        requiresProof: formData.get('requiresProof') === 'on',
        accountTitle: String(formData.get('accountTitle') ?? '') || undefined,
        accountNumber: String(formData.get('accountNumber') ?? '') || undefined,
        instructions: String(formData.get('instructions') ?? '') || undefined,
        sortOrder: formData.get('sortOrder') ?? 0,
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Enter a valid payment method name and details.' };
    },
    demoMessage: (data) => `Demo mode: payment method "${data.label}" validated.`,
    execute: async (supabase, data) => {
      const translations = await translateCatalogEntry({
        entityType: 'checkout payment method',
        fields: {
          label: data.label,
          description: data.description,
          instructions: data.instructions,
        },
        manualTranslations,
      });

      const { error } = await supabase.from('payment_methods').insert({
        label: data.label,
        slug: data.slug,
        description: data.description ?? '',
        requires_proof: data.requiresProof,
        account_title: data.accountTitle ?? null,
        account_number: data.accountNumber ?? null,
        instructions: data.instructions ?? null,
        sort_order: data.sortOrder,
        is_active: true,
        translations,
      });

      return error
        ? { error: 'Could not add payment method (a method with this name may exist).', message: '' }
        : { message: `Payment method "${data.label}" added.` };
    },
  });
}

export async function updatePaymentMethodAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, PAYMENT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => {
      const parsed = updatePaymentMethodSchema.safeParse({
        methodId: String(formData.get('methodId') ?? ''),
        label: String(formData.get('label') ?? ''),
        description: String(formData.get('description') ?? '') || undefined,
        requiresProof: formData.get('requiresProof') === 'on',
        accountTitle: String(formData.get('accountTitle') ?? '') || undefined,
        accountNumber: String(formData.get('accountNumber') ?? '') || undefined,
        instructions: String(formData.get('instructions') ?? '') || undefined,
        isActive: formData.get('isActive') === 'on',
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Enter a valid payment method name and details.' };
    },
    demoMessage: (data) => `Demo mode: payment method "${data.label}" update validated.`,
    execute: async (supabase, data) => {
      const { data: existing } = await supabase
        .from('payment_methods')
        .select('slug')
        .eq('id', data.methodId)
        .maybeSingle();

      const isCod = existing?.slug === 'cod';
      const requiresProof = isCod ? false : data.requiresProof;

      const translations = await translateCatalogEntry({
        entityType: 'checkout payment method',
        fields: {
          label: data.label,
          description: data.description,
          instructions: data.instructions,
        },
        manualTranslations,
      });

      const { error } = await supabase
        .from('payment_methods')
        .update({
          label: data.label,
          description: data.description ?? '',
          requires_proof: requiresProof,
          account_title: requiresProof ? (data.accountTitle ?? null) : null,
          account_number: requiresProof ? (data.accountNumber ?? null) : null,
          instructions: requiresProof ? (data.instructions ?? null) : null,
          is_active: data.isActive,
          translations,
        })
        .eq('id', data.methodId);

      return error
        ? { error: 'Could not update payment method.', message: '' }
        : { message: `Saved "${data.label}".` };
    },
  });
}
