'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
  createSupabaseAdminClient,
  isDefaultOwnerEmail,
} from '@/lib/supabase/admin';
import { requireAdminSession } from '@/lib/supabase/auth';
import type { AdminActionState } from '../schemas/admin.schema';

const grantAdminSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
});

const toggleRoleSchema = z.object({
  userId: z.string().uuid('Invalid user ID.'),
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

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return {
      status: 'error',
      message: 'SUPABASE_SECRET_KEY is required in .env.local to manage admin roles.',
    };
  }

  const targetEmail = parsed.data.email.toLowerCase();
  const { data: listData, error: listError } = await adminClient.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });

  if (listError) {
    return { status: 'error', message: 'Could not look up users in Supabase Auth.' };
  }

  const existingUser = listData.users.find(
    (u) => u.email?.trim().toLowerCase() === targetEmail
  );

  if (existingUser) {
    if (existingUser.app_metadata?.role === 'admin') {
      return { status: 'success', message: `${targetEmail} is already a Harbor Admin.` };
    }

    const { error: updateError } = await adminClient.auth.admin.updateUserById(
      existingUser.id,
      {
        app_metadata: {
          ...(existingUser.app_metadata ?? {}),
          role: 'admin',
        },
      }
    );

    if (updateError) {
      return { status: 'error', message: updateError.message };
    }

    revalidatePath('/admin');
    return {
      status: 'success',
      message: `Granted Harbor Admin access to ${targetEmail}.`,
    };
  }

  // Pre-create user with confirmed email + admin role so Google OAuth links seamlessly
  const { error: createError } = await adminClient.auth.admin.createUser({
    email: targetEmail,
    email_confirm: true,
    app_metadata: { role: 'admin' },
  });

  if (createError) {
    return { status: 'error', message: createError.message };
  }

  revalidatePath('/admin');
  return {
    status: 'success',
    message: `Pre-authorized ${targetEmail} as Harbor Admin. They can now sign in with Google.`,
  };
}

export async function toggleAdminRoleAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const auth = await requireAdminSession();
  if (!auth.authorized) {
    return { status: 'error', message: 'Unauthorized.' };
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

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return {
      status: 'error',
      message: 'SUPABASE_SECRET_KEY is required in .env.local.',
    };
  }

  const { data: targetData, error: fetchError } = await adminClient.auth.admin.getUserById(
    parsed.data.userId
  );

  if (fetchError || !targetData?.user) {
    return { status: 'error', message: 'User not found.' };
  }

  const targetUser = targetData.user;
  if (isDefaultOwnerEmail(targetUser.email) && !parsed.data.makeAdmin) {
    return { status: 'error', message: 'Default owner admin access cannot be revoked.' };
  }

  if (targetUser.id === auth.userId && !parsed.data.makeAdmin) {
    return { status: 'error', message: 'You cannot revoke your own admin access.' };
  }

  const { error: updateError } = await adminClient.auth.admin.updateUserById(
    targetUser.id,
    {
      app_metadata: {
        ...(targetUser.app_metadata ?? {}),
        role: parsed.data.makeAdmin ? 'admin' : 'user',
      },
    }
  );

  if (updateError) {
    return { status: 'error', message: updateError.message };
  }

  revalidatePath('/admin');
  return {
    status: 'success',
    message: parsed.data.makeAdmin
      ? `Granted admin access to ${targetUser.email ?? 'user'}.`
      : `Revoked admin access from ${targetUser.email ?? 'user'}.`,
  };
}
