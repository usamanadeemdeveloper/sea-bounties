import { isAdminUser } from '@/features/admin/lib/isAdminUser';
import { ensureOwnerAdminMetadata, isDefaultOwnerEmail } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function resolveOAuthCallback({
  code,
  nextPath,
}: {
  code: string | null;
  nextPath: string;
}): Promise<{ redirectPath: string }> {
  const isAdminFlow = nextPath.startsWith('/admin');
  const errorRedirect = isAdminFlow
    ? '/admin/login?error=oauth_failed'
    : '/login?error=oauth_failed';

  if (!code) {
    return { redirectPath: errorRedirect };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { redirectPath: nextPath };
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return { redirectPath: errorRedirect };
  }

  const user = data.user;
  const isVerifiedOwner =
    Boolean(user.email_confirmed_at) && isDefaultOwnerEmail(user.email);
  let isAdmin = isAdminUser(user);

  if (isVerifiedOwner && user.app_metadata?.role !== 'admin') {
    const updated = await ensureOwnerAdminMetadata(
      user.id,
      user.email,
      user.app_metadata
    );
    if (updated) {
      await supabase.auth.refreshSession();
      isAdmin = true;
    }
  }

  // Only enforce admin role when signing in via an /admin flow; never delete existing customer accounts.
  if (isAdminFlow && !isAdmin) {
    await supabase.auth.signOut();

    const params = new URLSearchParams({ error: 'not_admin' });
    if (user.email) {
      params.set('email', user.email);
    }
    return { redirectPath: `/admin/login?${params.toString()}` };
  }

  return { redirectPath: nextPath };
}
