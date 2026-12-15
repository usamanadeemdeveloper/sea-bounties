'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { isCaptchaConfigured } from '@/features/auth/lib/captcha';
import { recordSecurityStrikeAndTriage } from '@/lib/security/ipThreatAi';
import { checkAdminLoginRateLimit } from '@/lib/security/rateLimit';
import { adminLoginSchema, type AdminActionState } from '../schemas/admin.schema';
import { authenticateAdmin, signOutAdmin } from '../services/adminAuth.service';

export async function loginAdminAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const reqHeaders = await headers();
  const clientIp = reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown-ip';
  const userAgent = reqHeaders.get('user-agent');
  const allowed = await checkAdminLoginRateLimit(clientIp);
  if (!allowed) {
    return {
      status: 'error',
      message: 'Too many login attempts. Please wait 10 minutes before trying again.',
    };
  }

  // Supabase verifies the single-use Turnstile token inside signInWithPassword.
  const turnstileToken = String(formData.get('turnstileToken') ?? '').trim();
  if (isCaptchaConfigured() && !turnstileToken) {
    return {
      status: 'error',
      message: 'Please complete the human verification check before signing in.',
    };
  }

  const parsed = adminLoginSchema.safeParse({
    email: String(formData.get('email') ?? ''),
    password: String(formData.get('password') ?? ''),
  });

  if (!parsed.success) {
    return { status: 'error', message: 'Enter a valid admin email and password.' };
  }

  const result = await authenticateAdmin({
    ...parsed.data,
    captchaToken: turnstileToken || undefined,
  });
  if (!result.ok) {
    if (result.captchaFailed) {
      after(async () => {
        await recordSecurityStrikeAndTriage({
          ipAddress: clientIp,
          scope: 'admin_login',
          signal: 'turnstile_failed',
          userAgent,
        });
      });
    }
    return result.state;
  }

  redirect('/admin');
}

export async function logoutAdminAction(): Promise<void> {
  await signOutAdmin();
  redirect('/admin/login');
}
