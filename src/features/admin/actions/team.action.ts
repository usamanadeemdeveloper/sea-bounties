'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdminSession } from '@/lib/supabase/auth';
import type { AdminActionState } from '../schemas/admin.schema';
import { grantAdminByEmail, toggleAdminRole } from '../services/team.service';

const grantAdminSchema = z.object({
  email: z.preprocess(
    (v) => (typeof v === 'string' ? v.trim() : v),
    z.email('Enter a valid email address.'),
  ),
});

const toggleRoleSchema = z.object({
  userId: z.uuid('Invalid user ID.'),
  makeAdmin: z.enum(['true', 'false']).transform((v) => v === 'true'),
});

export async function grantAdminByEmailAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return { status: 'error', message: 'Unauthorized.' };
  }
  if (!auth.isOwner) {
    return { status: 'error', message: 'Only the owner can manage admin access.' };
  }
  if (auth.isDemoMode) {
    return {
      status: 'error',
      message: 'Connect Supabase & SUPABASE_SECRET_KEY in .env.local to manage admins.',
    };
  }

  const parsed = grantAdminSchema.safeParse({
    email: String(formData.get('email') ?? ''),
  });
  if (!parsed.success) {
    return {
      status: 'error',
      message: parsed.error.issues[0]?.message ?? 'Invalid email address.',
    };
  }

  const result = await grantAdminByEmail(parsed.data.email);
  if (result.status === 'success') {
    revalidatePath('/admin');
  }
  return result;
}

export async function toggleAdminRoleAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return { status: 'error', message: 'Unauthorized.' };
  }
  if (!auth.isOwner) {
    return { status: 'error', message: 'Only the owner can manage admin access.' };
  }
  if (auth.isDemoMode) {
    return {
      status: 'error',
      message: 'Connect Supabase & SUPABASE_SECRET_KEY in .env.local to manage admins.',
    };
  }

  const parsed = toggleRoleSchema.safeParse({
    userId: String(formData.get('userId') ?? ''),
    makeAdmin: String(formData.get('makeAdmin') ?? ''),
  });
  if (!parsed.success) {
    return { status: 'error', message: 'Invalid request.' };
  }

  const result = await toggleAdminRole({
    userId: parsed.data.userId,
    makeAdmin: parsed.data.makeAdmin,
    actingUserId: auth.userId,
  });
  if (result.status === 'success') {
    revalidatePath('/admin');
  }
  return result;
}
