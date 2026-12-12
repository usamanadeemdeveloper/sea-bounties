'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { after } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ensureOwnerAdminMetadata, isDefaultOwnerEmail } from '@/lib/supabase/admin';
import { checkAdminLoginRateLimit } from '@/lib/security/rateLimit';
import { verifyTurnstileToken } from '@/lib/security/botVerification';
import { recordSecurityStrikeAndTriage } from '@/lib/security/ipThreatAi';
import { adminLoginSchema, type AdminActionState } from '../schemas/admin.schema';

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

  const turnstileToken = String(formData.get('turnstileToken') ?? '');
  const turnstile = await verifyTurnstileToken(turnstileToken, clientIp);
  if (!turnstile.success) {
    after(async () => {
      await recordSecurityStrikeAndTriage({
        ipAddress: clientIp,
        scope: 'admin_login',
        signal: 'turnstile_failed',
        userAgent,
      });
    });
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

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect('/admin');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    return { status: 'error', message: 'Invalid admin credentials.' };
  }

  const isOwner = isDefaultOwnerEmail(data.user.email);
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

  if (!isAdmin && !isOwner) {
    await supabase.auth.signOut();
    return {
      status: 'error',
      message: 'This account does not have Harbor Admin access.',
    };
  }

  redirect('/admin');
}

export async function logoutAdminAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect('/admin/login');
}
