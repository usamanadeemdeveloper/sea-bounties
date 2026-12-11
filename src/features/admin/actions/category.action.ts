'use server';

import { toSlug } from '@/lib/formatters/slug';
import {
  createCategorySchema,
  updateCategorySchema,
  type AdminActionState,
} from '../schemas/admin.schema';
import { runAdminMutation } from '../lib/runAdminMutation';

function extractCategoryFields(formData: FormData) {
  return {
    name: String(formData.get('name') ?? ''),
    description: String(formData.get('description') ?? ''),
  };
}

export async function createCategoryAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => {
      const fields = extractCategoryFields(formData);
      const rawSlug = String(formData.get('slug') ?? '').trim();
      const parsed = createCategorySchema.safeParse({
        ...fields,
        slug: rawSlug || toSlug(fields.name),
        sortOrder: formData.get('sortOrder') ?? 0,
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Enter a valid category name.' };
    },
    demoMessage: (data) =>
      `Demo mode: "${data.name}" validated. Connect Supabase to persist categories.`,
    execute: async (supabase, data) => {
      const { error } = await supabase.from('categories').insert({
        name: data.name,
        slug: data.slug,
        description: data.description ?? '',
        sort_order: data.sortOrder,
        is_active: true,
      });

      return error
        ? { error: 'Could not create category (a category with this name may exist).', message: '' }
        : { message: `Category "${data.name}" added.` };
    },
  });
}

export async function updateCategoryAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => {
      const parsed = updateCategorySchema.safeParse({
        ...extractCategoryFields(formData),
        categoryId: String(formData.get('categoryId') ?? ''),
        isActive: formData.get('isActive') === 'on',
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Enter a valid category name.' };
    },
    demoMessage: (data) => `Demo mode: "${data.name}" update validated.`,
    execute: async (supabase, data) => {
      const { error } = await supabase
        .from('categories')
        .update({
          name: data.name,
          description: data.description ?? '',
          is_active: data.isActive,
        })
        .eq('id', data.categoryId);

      return error
        ? { error: 'Could not update category.', message: '' }
        : { message: `Saved "${data.name}".` };
    },
  });
}
