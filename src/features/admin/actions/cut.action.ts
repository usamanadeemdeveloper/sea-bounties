'use server';

import { toSlug } from '@/lib/formatters/slug';
import {
  extractManualTranslations,
  translateCatalogEntry,
} from '@/lib/i18n/translateCatalogEntry';
import {
  createCutOptionSchema,
  updateCutOptionSchema,
  type AdminActionState,
} from '../schemas/admin.schema';
import { runAdminMutation } from '../lib/runAdminMutation';

const CUT_TRANSLATED_FIELDS = ['label', 'description'] as const;

function extractCutFields(formData: FormData) {
  return {
    label: String(formData.get('label') ?? ''),
    description: String(formData.get('description') ?? ''),
    feePerKgPkr: formData.get('feePerKgPkr') ?? 0,
  };
}

export async function createCutOptionAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, CUT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => {
      const fields = extractCutFields(formData);
      const rawSlug = String(formData.get('slug') ?? '').trim();
      const parsed = createCutOptionSchema.safeParse({
        ...fields,
        slug: rawSlug || toSlug(fields.label),
        sortOrder: formData.get('sortOrder') ?? 0,
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Check cut label, description, and fee.' };
    },
    demoMessage: (data) =>
      `Demo mode: "${data.label}" validated. Connect Supabase to persist cut styles.`,
    execute: async (supabase, data) => {
      const translations = await translateCatalogEntry({
        entityType: 'fish cut style',
        fields: {
          label: data.label,
          description: data.description,
        },
        manualTranslations,
      });

      const { error } = await supabase.from('cut_options').insert({
        label: data.label,
        slug: data.slug,
        description: data.description,
        fee_per_kg_pkr: data.feePerKgPkr,
        sort_order: data.sortOrder,
        translations,
      });

      return error
        ? { error: 'Could not add cut style (a cut with this name may exist).', message: '' }
        : { message: `Cut style "${data.label}" added.` };
    },
  });
}

export async function updateCutOptionAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, CUT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => {
      const parsed = updateCutOptionSchema.safeParse({
        ...extractCutFields(formData),
        cutId: String(formData.get('cutId') ?? ''),
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Check cut label, description, and fee.' };
    },
    demoMessage: (data) => `Demo mode: "${data.label}" update validated.`,
    execute: async (supabase, data) => {
      const translations = await translateCatalogEntry({
        entityType: 'fish cut style',
        fields: {
          label: data.label,
          description: data.description,
        },
        manualTranslations,
      });

      const { error } = await supabase
        .from('cut_options')
        .update({
          label: data.label,
          description: data.description,
          fee_per_kg_pkr: data.feePerKgPkr,
          translations,
        })
        .eq('id', data.cutId);

      return error
        ? { error: 'Could not update cut style.', message: '' }
        : { message: `Saved "${data.label}".` };
    },
  });
}
