import { isCaptchaError } from '@/features/auth/lib/captcha';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ensureOwnerAdminMetadata, isDefaultOwnerEmail } from '@/lib/supabase/admin';
import type { AdminActionState } from '../schemas/admin.schema';

export async function authenticateAdmin(credentials: {
  email: string;
  password: string;
  captchaToken?: string;
}): Promise<
  { ok: true; email?: string } | { ok: false; state: AdminActionState; captchaFailed?: boolean }
> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { ok: true };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: credentials.email,
    password: credentials.password,
    options: { captchaToken: credentials.captchaToken },
  });

  if (isCaptchaError(error)) {
    return {
      ok: false,
      captchaFailed: true,
      state: {
        status: 'error',
        message: 'Please complete the human verification check before signing in.',
      },
    };
  }

  if (error || !data.user) {
    return {
      ok: false,
      state: { status: 'error', message: 'Invalid admin credentials.' },
    };
  }

  const isOwner =
    Boolean(data.user.email_confirmed_at) && isDefaultOwnerEmail(data.user.email);
  let isAdmin = data.user.app_metadata?.role === 'admin';

  if (isOwner && !isAdmin) {
    const promoted = await ensureOwnerAdminMetadata(
      data.user.id,
      data.user.email,
      data.user.app_metadata
    );
    if (promoted) {
      await supabase.auth.refreshSession();
      isAdmin = true;
    }
  }

  if (!isAdmin) {
    await supabase.auth.signOut();
    return {
      ok: false,
      state: {
        status: 'error',
        message: 'This account does not have Harbor Admin access.',
      },
    };
  }

  return { ok: true, email: data.user.email ?? undefined };
}

export async function signOutAdmin(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
}
