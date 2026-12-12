'use server';

import { toSlug } from '@/lib/formatters/slug';
import {
  extractManualTranslations,
  translateCatalogEntry,
} from '@/lib/i18n/translateCatalogEntry';
import {
  createZoneSchema,
  updateZoneSchema,
  type AdminActionState,
} from '../schemas/admin.schema';
import { runAdminMutation } from '../lib/runAdminMutation';

const ZONE_TRANSLATED_FIELDS = ['name', 'estimatedWindow'] as const;

function extractZoneFields(formData: FormData) {
  const rawFreeAbove = String(formData.get('freeAbovePkr') ?? '').trim();
  return {
    name: String(formData.get('name') ?? ''),
    feePkr: formData.get('feePkr'),
    freeAbovePkr: rawFreeAbove === '' ? null : rawFreeAbove,
    estimatedWindow: String(formData.get('estimatedWindow') ?? ''),
  };
}

export async function createZoneAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, ZONE_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => {
      const fields = extractZoneFields(formData);
      const rawSlug = String(formData.get('slug') ?? '').trim();
      const parsed = createZoneSchema.safeParse({
        ...fields,
        slug: rawSlug || toSlug(fields.name),
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Check zone name, delivery fee, and window.' };
    },
    demoMessage: (data) =>
      `Demo mode: "${data.name}" validated. Connect Supabase to persist zones.`,
    execute: async (supabase, data) => {
      const translations = await translateCatalogEntry({
        entityType: 'Karachi delivery zone',
        fields: {
          name: data.name,
          estimatedWindow: data.estimatedWindow,
        },
        manualTranslations,
      });

      const { error } = await supabase.from('delivery_zones').insert({
        name: data.name,
        slug: data.slug,
        fee_pkr: data.feePkr,
        free_above_pkr: data.freeAbovePkr,
        estimated_window: data.estimatedWindow,
        is_active: true,
        translations,
      });

      return error
        ? { error: 'Could not add delivery zone (a zone with this name may exist).', message: '' }
        : { message: `Delivery zone "${data.name}" added.` };
    },
  });
}

export async function updateZoneAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, ZONE_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => {
      const parsed = updateZoneSchema.safeParse({
        ...extractZoneFields(formData),
        zoneId: String(formData.get('zoneId') ?? ''),
        isActive: formData.get('isActive') === 'on',
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Check zone name, fee, and delivery window.' };
    },
    demoMessage: (data) => `Demo mode: "${data.name}" update validated.`,
    execute: async (supabase, data) => {
      const translations = await translateCatalogEntry({
        entityType: 'Karachi delivery zone',
        fields: {
          name: data.name,
          estimatedWindow: data.estimatedWindow,
        },
        manualTranslations,
      });

      const { error } = await supabase
        .from('delivery_zones')
        .update({
          name: data.name,
          fee_pkr: data.feePkr,
          free_above_pkr: data.freeAbovePkr,
          estimated_window: data.estimatedWindow,
          is_active: data.isActive,
          translations,
        })
        .eq('id', data.zoneId);

      return error
        ? { error: 'Could not update delivery zone.', message: '' }
        : { message: `Saved "${data.name}".` };
    },
  });
}
