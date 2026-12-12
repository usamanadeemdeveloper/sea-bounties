'use server';

import { toSlug } from '@/lib/formatters/slug';
import {
  extractManualTranslations,
  translateCatalogEntry,
} from '@/lib/i18n/translateCatalogEntry';
import {
  createDeliverySlotSchema,
  updateDeliverySlotSchema,
  updateStoreSettingsSchema,
  type AdminActionState,
} from '../schemas/admin.schema';
import { runAdminMutation } from '../lib/runAdminMutation';

const SLOT_TRANSLATED_FIELDS = ['label'] as const;

export async function createDeliverySlotAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, SLOT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => {
      const label = String(formData.get('label') ?? '');
      const rawSlug = String(formData.get('slug') ?? '').trim();
      const parsed = createDeliverySlotSchema.safeParse({
        label,
        slug: rawSlug || toSlug(label, '_'),
        sortOrder: formData.get('sortOrder') ?? 0,
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Enter a valid delivery slot label.' };
    },
    demoMessage: (data) => `Demo mode: slot "${data.label}" validated.`,
    execute: async (supabase, data) => {
      const translations = await translateCatalogEntry({
        entityType: 'delivery time slot',
        fields: { label: data.label },
        manualTranslations,
      });

      const { error } = await supabase.from('delivery_slots').insert({
        label: data.label,
        slug: data.slug,
        sort_order: data.sortOrder,
        is_active: true,
        translations,
      });

      return error
        ? { error: 'Could not add delivery slot (a slot with this name may exist).', message: '' }
        : { message: `Delivery slot "${data.label}" added.` };
    },
  });
}

export async function updateDeliverySlotAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const manualTranslations = extractManualTranslations(formData, SLOT_TRANSLATED_FIELDS);

  return runAdminMutation({
    parse: () => {
      const parsed = updateDeliverySlotSchema.safeParse({
        slotId: String(formData.get('slotId') ?? ''),
        label: String(formData.get('label') ?? ''),
        isActive: formData.get('isActive') === 'on',
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Enter a valid delivery slot label.' };
    },
    demoMessage: (data) => `Demo mode: slot "${data.label}" update validated.`,
    execute: async (supabase, data) => {
      const translations = await translateCatalogEntry({
        entityType: 'delivery time slot',
        fields: { label: data.label },
        manualTranslations,
      });

      const { error } = await supabase
        .from('delivery_slots')
        .update({
          label: data.label,
          is_active: data.isActive,
          translations,
        })
        .eq('id', data.slotId);

      return error
        ? { error: 'Could not update delivery slot.', message: '' }
        : { message: `Saved "${data.label}".` };
    },
  });
}

export async function updateStoreSettingsAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => {
      const parsed = updateStoreSettingsSchema.safeParse({
        heroBadgeText: String(formData.get('heroBadgeText') ?? ''),
        harborNotice: String(formData.get('harborNotice') ?? '') || undefined,
        isStoreOpen: formData.get('isStoreOpen') === 'on',
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Check hero badge text and notice length.' };
    },
    demoMessage: () => 'Demo mode: harbor settings validated.',
    execute: async (supabase, data) => {
      const { error } = await supabase.from('store_settings').upsert({
        id: 'default',
        hero_badge_text: data.heroBadgeText,
        harbor_notice: data.harborNotice ?? null,
        is_store_open: data.isStoreOpen,
        updated_at: new Date().toISOString(),
      });

      return error
        ? { error: 'Failed to update harbor settings.', message: '' }
        : { message: 'Storefront harbor settings updated.' };
    },
  });
}
