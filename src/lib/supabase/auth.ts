import { createSupabaseServerClient } from './server';

export interface AdminAuthCheck {
  authorized: boolean;
  isDemoMode: boolean;
  email?: string;
}

/**
 * Authoritative Data Access Layer check for admin routes and Server Actions.
 * Uses getClaims() to cryptographically verify the JWT rather than trusting cookies alone.
 */
export async function requireAdminSession(): Promise<AdminAuthCheck> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { authorized: true, isDemoMode: true, email: 'demo@seabounties.local' };
  }

  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    return { authorized: false, isDemoMode: false };
  }

  const claims = data.claims as Record<string, unknown>;
  const appMetadata = (claims.app_metadata ?? {}) as Record<string, unknown>;
  const isAdmin = appMetadata.role === 'admin';

  if (!isAdmin) {
    return { authorized: false, isDemoMode: false };
  }

  return {
    authorized: true,
    isDemoMode: false,
    email: typeof claims.email === 'string' ? claims.email : undefined,
  };
}
