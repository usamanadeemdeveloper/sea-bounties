'use server';

import { headers } from 'next/headers';
import { isCaptchaConfigured, isCaptchaError } from '@/features/auth/lib/captcha';
import { getSiteUrl } from '@/lib/config/site';
import { getClientIpFromHeaders } from '@/lib/security/ip';
import { checkAdminLoginRateLimit } from '@/lib/security/rateLimit';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { adminSignupSchema, type AdminActionState } from '../schemas/admin.schema';

/**
 * Creates a normal (customer-level) account. It grants NO admin access: the owner
 * must approve the email from the Team section before it can open /admin.
 * Runs on the server; Supabase verifies the Turnstile token.
 */
export async function signupAdminAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const reqHeaders = await headers();
  const clientIp = getClientIpFromHeaders(reqHeaders);
  const limit = await checkAdminLoginRateLimit({ ip: clientIp });
  if (!limit.allowed) {
    return {
      status: 'error',
      code: 'RATE_LIMITED',
      message: limit.message ?? 'Too many attempts. Please wait a few minutes before trying again.',
    };
  }

  // Supabase verifies the single-use Turnstile token inside signUp.
  const turnstileToken = String(formData.get('turnstileToken') ?? '').trim();
  if (isCaptchaConfigured() && !turnstileToken) {
    return { status: 'error', message: 'Please complete the human verification check.' };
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

  const origin = reqHeaders.get('origin') ?? getSiteUrl();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent('/admin/login')}`,
      captchaToken: turnstileToken || undefined,
    },
  });

  if (error) {
    return {
      status: 'error',
      message: isCaptchaError(error)
        ? 'Please complete the human verification check.'
        : error.message || 'Could not create the account.',
    };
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
