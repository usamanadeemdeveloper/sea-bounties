'use server';

import { toSlug } from '@/lib/formatters/slug';
import {
  createSpeciesSchema,
  updateSpeciesSchema,
  type AdminActionState,
} from '../schemas/admin.schema';
import { runAdminMutation } from '../lib/runAdminMutation';

interface SpeciesFields {
  name: string;
  localName: string;
  categoryId: string;
  originWaters: string;
  tasteProfile: string;
  description: string;
  imageUrl: string;
  cutOptionIds: string[];
}

function extractSpeciesFields(formData: FormData): SpeciesFields {
  return {
    name: String(formData.get('name') ?? ''),
    localName: String(formData.get('localName') ?? ''),
    categoryId: String(formData.get('categoryId') ?? ''),
    originWaters: String(formData.get('originWaters') ?? 'Arabian Sea (Karachi Coast)'),
    tasteProfile: String(formData.get('tasteProfile') ?? ''),
    description: String(formData.get('description') ?? ''),
    imageUrl: String(formData.get('imageUrl') ?? '/images/catch-placeholder.svg'),
    cutOptionIds: formData.getAll('cutOptionIds').map(String).filter(Boolean),
  };
}

function toSpeciesPayload(data: SpeciesFields) {
  return {
    name: data.name,
    local_name: data.localName,
    category_id: data.categoryId,
    origin_waters: data.originWaters,
    taste_profile: data.tasteProfile,
    description: data.description,
    image_url: data.imageUrl,
  };
}

export async function createSpeciesAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => {
      const fields = extractSpeciesFields(formData);
      const rawSlug = String(formData.get('slug') ?? '').trim();
      const parsed = createSpeciesSchema.safeParse({
        ...fields,
        slug: rawSlug || toSlug(fields.name),
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : {
            success: false,
            errorMessage: 'Fill all species fields and pick at least one cut option.',
          };
    },
    demoMessage: (data) =>
      `Demo mode: "${data.name}" validated. Connect Supabase to persist new species.`,
    execute: async (supabase, data) => {
      const { data: inserted, error } = await supabase
        .from('species')
        .insert({
          ...toSpeciesPayload(data),
          slug: data.slug,
          category: data.categoryId,
          is_featured: true,
        })
        .select('id')
        .single();

      if (error || !inserted) {
        return { error: 'Could not create species (a species with this name may exist).', message: '' };
      }

      const cutRows = data.cutOptionIds.map((cutId) => ({
        species_id: inserted.id,
        cut_option_id: cutId,
      }));
      await supabase.from('species_cuts').insert(cutRows);

      return { message: `Species "${data.name}" created.` };
    },
  });
}

export async function updateSpeciesAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => {
      const parsed = updateSpeciesSchema.safeParse({
        ...extractSpeciesFields(formData),
        speciesId: String(formData.get('speciesId') ?? ''),
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : {
            success: false,
            errorMessage: 'Fill all species fields and keep at least one cut option selected.',
          };
    },
    demoMessage: (data) => `Demo mode: "${data.name}" update validated.`,
    execute: async (supabase, data) => {
      const { error } = await supabase
        .from('species')
        .update(toSpeciesPayload(data))
        .eq('id', data.speciesId);

      if (error) {
        return { error: 'Could not update species.', message: '' };
      }

      await supabase.from('species_cuts').delete().eq('species_id', data.speciesId);
      const cutRows = data.cutOptionIds.map((cutId) => ({
        species_id: data.speciesId,
        cut_option_id: cutId,
      }));
      await supabase.from('species_cuts').insert(cutRows);

      return { message: `Saved "${data.name}".` };
    },
  });
}
