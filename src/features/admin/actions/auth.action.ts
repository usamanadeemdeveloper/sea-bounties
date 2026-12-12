'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ensureOwnerAdminMetadata, isDefaultOwnerEmail } from '@/lib/supabase/admin';
import { checkAdminLoginRateLimit } from '@/lib/security/rateLimit';
import { adminLoginSchema, type AdminActionState } from '../schemas/admin.schema';

export async function loginAdminAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const reqHeaders = await headers();
  const clientIp = reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown-ip';
  const allowed = await checkAdminLoginRateLimit(clientIp);
  if (!allowed) {
    return {
      status: 'error',
      message: 'Too many login attempts. Please wait 10 minutes before trying again.',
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
