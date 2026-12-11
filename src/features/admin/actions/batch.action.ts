'use server';

import { after } from 'next/server';
import {
  createBatchSchema,
  updateBatchSchema,
  type AdminActionState,
} from '../schemas/admin.schema';
import { runAdminMutation } from '../lib/runAdminMutation';
import { dispatchProactiveCatchAlerts } from '@/features/notifications/services/proactiveAlerts.service';

export async function createBatchAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => {
      const parsed = createBatchSchema.safeParse({
        speciesId: String(formData.get('speciesId') ?? ''),
        harborSource: String(formData.get('harborSource') ?? 'Karachi Fish Harbour (Keamari)'),
        boatName: String(formData.get('boatName') ?? '') || undefined,
        pricePerKgPkr: formData.get('pricePerKgPkr'),
        totalGrams: formData.get('totalGrams'),
        minOrderGrams: formData.get('minOrderGrams') ?? 500,
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Check species, price, and total grams.' };
    },
    demoMessage: () => 'Demo mode: new morning batch validated. Connect Supabase to persist.',
    execute: async (supabase, data) => {
      const { error } = await supabase.from('daily_batches').insert({
        species_id: data.speciesId,
        harbor_source: data.harborSource,
        boat_name: data.boatName ?? null,
        price_per_kg_pkr: data.pricePerKgPkr,
        total_grams: data.totalGrams,
        remaining_grams: data.totalGrams,
        min_order_grams: data.minOrderGrams,
        is_active: true,
      });

      if (error) {
        return { error: 'Failed to launch morning batch.', message: '' };
      }

      after(async () => {
        await dispatchProactiveCatchAlerts({
          trigger: 'new_batch',
          speciesId: data.speciesId,
        });
      });

      return { message: 'New morning batch launched on storefront.' };
    },
  });
}

export async function updateBatchAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => {
      const parsed = updateBatchSchema.safeParse({
        batchId: String(formData.get('batchId') ?? ''),
        pricePerKgPkr: formData.get('pricePerKgPkr'),
        remainingGrams: formData.get('remainingGrams'),
        isActive: formData.get('isActive') === 'on',
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Invalid price or stock values.' };
    },
    demoMessage: () =>
      'Demo mode: connect Supabase in .env.local to persist morning catch updates.',
    execute: async (supabase, data) => {
      const { error } = await supabase
        .from('daily_batches')
        .update({
          price_per_kg_pkr: data.pricePerKgPkr,
          remaining_grams: data.remainingGrams,
          is_active: data.isActive,
        })
        .eq('id', data.batchId);

      return error
        ? { error: 'Failed to update batch. Ensure admin RLS role is active.', message: '' }
        : { message: 'Morning catch updated and storefront cache refreshed.' };
    },
  });
}
