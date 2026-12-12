import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  createSupabaseAdminClient,
  ensureOwnerAdminMetadata,
  isDefaultOwnerEmail,
} from '@/lib/supabase/admin';

function getSafeRedirectPath(rawNext: string | null): string {
  if (!rawNext || !rawNext.startsWith('/') || rawNext.startsWith('//')) {
    return '/admin';
  }
  return rawNext;
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const nextPath = getSafeRedirectPath(requestUrl.searchParams.get('next'));

  if (!code) {
    return NextResponse.redirect(new URL('/admin/login?error=oauth_failed', requestUrl.origin));
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(new URL('/admin', requestUrl.origin));
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(new URL('/admin/login?error=oauth_failed', requestUrl.origin));
  }

  const user = data.user;
  const isOwner = isDefaultOwnerEmail(user.email);
  let isAdmin = user.app_metadata?.role === 'admin';

  if (isOwner && !isAdmin) {
    const updated = await ensureOwnerAdminMetadata(user.id, user.email, user.app_metadata);
    if (updated) {
      await supabase.auth.refreshSession();
      isAdmin = true;
    }
  }

  if (!isAdmin && !isOwner) {
    await supabase.auth.signOut();
    try {
      const adminClient = createSupabaseAdminClient();
      await adminClient?.auth.admin.deleteUser(user.id);
    } catch {
      // Non-blocking cleanup: do not prevent redirect if user deletion fails
    }

    const loginUrl = new URL('/admin/login', requestUrl.origin);
    loginUrl.searchParams.set('error', 'not_admin');
    if (user.email) {
      loginUrl.searchParams.set('email', user.email);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
}
