'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { isCaptchaConfigured } from '@/features/auth/lib/captcha';
import { getClientIpFromHeaders } from '@/lib/security/ip';
import { recordSecurityStrikeAndTriage, trustOwnerIp } from '@/lib/security/ipThreatAi';
import { describeLadderOutcome } from '@/lib/security/ladderMessages';
import { checkAdminLoginRateLimit } from '@/lib/security/rateLimit';
import { adminLoginSchema, type AdminActionState } from '../schemas/admin.schema';
import { authenticateAdmin, signOutAdmin } from '../services/adminAuth.service';

export async function loginAdminAction(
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
      message: limit.message ?? 'Too many login attempts. Please wait 10 minutes before trying again.',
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
      const outcome = await recordSecurityStrikeAndTriage({
        ipAddress: clientIp,
        scope: 'admin_login',
        signal: 'turnstile_failed',
      });
      const notice = describeLadderOutcome(outcome);
      if (notice) {
        return { status: 'error', code: 'RATE_LIMITED', message: notice };
      }
    }
    return result.state;
  }

  await trustOwnerIp(clientIp, result.email);
  redirect('/admin');
}

export async function logoutAdminAction(): Promise<void> {
  await signOutAdmin();
  redirect('/admin/login');
}
