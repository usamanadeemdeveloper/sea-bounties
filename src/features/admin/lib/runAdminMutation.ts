import { updateTag } from 'next/cache';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import { requireAdminSession } from '@/lib/supabase/auth';
import { DAILY_CATCH_CACHE_TAG } from '@/lib/cache/tags';
import {
  toAppError,
  UnauthorizedError,
  ValidationError,
} from '@/lib/errors/appError';
import type { AdminActionState } from '../schemas/admin.schema';

interface AdminMutationOptions<T> {
  parse: () => { success: true; data: T } | { success: false; errorMessage: string };
  demoMessage: (data: T) => string;
  execute: (data: T) => Promise<{ error?: string; message: string }>;
  revalidateCatalog?: boolean;
}

export async function runAdminMutation<T>({
  parse,
  demoMessage,
  execute,
  revalidateCatalog = true,
}: AdminMutationOptions<T>): Promise<AdminActionState> {
  try {
    const auth = await requireAdminSession();
    if (!auth.authorized) {
      throw new UnauthorizedError();
    }

    const parsed = parse();
    if (!parsed.success) {
      throw new ValidationError(parsed.errorMessage);
    }

    if (!isSupabaseConfigured()) {
      return { status: 'success', message: demoMessage(parsed.data) };
    }

    const result = await execute(parsed.data);
    if (result.error) {
      return { status: 'error', code: 'DATABASE_ERROR', message: result.error };
    }

    if (revalidateCatalog) {
      updateTag(DAILY_CATCH_CACHE_TAG);
    }

    return { status: 'success', message: result.message };
  } catch (error) {
    const appErr = toAppError(error, 'runAdminMutation');
    return {
      status: 'error',
      code: appErr.code,
      message: appErr.message,
    };
  }
}
