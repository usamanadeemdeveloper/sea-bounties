'use server';

import { headers } from 'next/headers';
import { verifyAuthTurnstileAction } from '@/features/auth/actions/verifyTurnstile.action';
import { getSiteUrl } from '@/lib/config/site';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { adminSignupSchema, type AdminActionState } from '../schemas/admin.schema';

/**
 * Creates a normal (customer-level) account. It grants NO admin access: the owner
 * must approve the email from the Team section before it can open /admin.
 * Runs on the server so the Turnstile check is enforced before Supabase is called.
 */
export async function signupAdminAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const humanCheck = await verifyAuthTurnstileAction({
    turnstileToken: String(formData.get('turnstileToken') ?? ''),
    scope: 'admin_recovery',
  });
  if (!humanCheck.ok) {
    return { status: 'error', message: humanCheck.error ?? 'Human verification failed.' };
  }

  const parsed = adminSignupSchema.safeParse({
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
    confirmPassword: String(formData.get('confirmPassword') ?? ''),
  });
  if (!parsed.success) {
    return {
      status: 'error',
      message: parsed.error.issues[0]?.message ?? 'Check the form and try again.',
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: 'error', message: 'Authentication service is unavailable right now.' };
  }

  const origin = (await headers()).get('origin') ?? getSiteUrl();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent('/admin/login')}`,
    },
  });

  if (error) {
    return { status: 'error', message: error.message || 'Could not create the account.' };
  }

  // If email confirmation is off, Supabase returns a live session. Never keep it here.
  if (data.session) {
    await supabase.auth.signOut();
  }

  // Same answer whether or not the email already existed (no account enumeration).
  return {
    status: 'success',
    message:
      'Check your email to confirm your address. After that, the owner must approve your admin access before you can sign in.',
  };
}
