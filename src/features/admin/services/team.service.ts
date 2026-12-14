import {
  createSupabaseAdminClient,
  isDefaultOwnerEmail,
} from '@/lib/supabase/admin';
import type { AdminActionState } from '../schemas/admin.schema';

export async function grantAdminByEmail(email: string): Promise<AdminActionState> {
  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return {
      status: 'error',
      message: 'SUPABASE_SECRET_KEY is required in .env.local to manage admin roles.',
    };
  }

  const targetEmail = email.toLowerCase();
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

    return {
      status: 'success',
      message: `Granted Harbor Admin access to ${targetEmail}.`,
    };
  }

  const { error: createError } = await adminClient.auth.admin.createUser({
    email: targetEmail,
    email_confirm: true,
    app_metadata: { role: 'admin' },
  });

  if (createError) {
    return { status: 'error', message: createError.message };
  }

  return {
    status: 'success',
    message: `Pre-authorized ${targetEmail} as Harbor Admin. They can now sign in with Google.`,
  };
}

export async function toggleAdminRole(params: {
  userId: string;
  makeAdmin: boolean;
  actingUserId?: string;
}): Promise<AdminActionState> {
  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return {
      status: 'error',
      message: 'SUPABASE_SECRET_KEY is required in .env.local.',
    };
  }

  const { data: targetData, error: fetchError } = await adminClient.auth.admin.getUserById(
    params.userId
  );

  if (fetchError || !targetData?.user) {
    return { status: 'error', message: 'User not found.' };
  }

  const targetUser = targetData.user;
  if (isDefaultOwnerEmail(targetUser.email) && !params.makeAdmin) {
    return { status: 'error', message: 'Default owner admin access cannot be revoked.' };
  }

  if (targetUser.id === params.actingUserId && !params.makeAdmin) {
    return { status: 'error', message: 'You cannot revoke your own admin access.' };
  }

  const { error: updateError } = await adminClient.auth.admin.updateUserById(
    targetUser.id,
    {
      app_metadata: {
        ...(targetUser.app_metadata ?? {}),
        role: params.makeAdmin ? 'admin' : 'user',
      },
    }
  );

  if (updateError) {
    return { status: 'error', message: updateError.message };
  }

  return {
    status: 'success',
    message: params.makeAdmin
      ? `Granted admin access to ${targetUser.email ?? 'user'}.`
      : `Revoked admin access from ${targetUser.email ?? 'user'}.`,
  };
}
