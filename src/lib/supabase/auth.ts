import { isAdminClaims } from '@/features/admin/lib/isAdminUser';
import { createSupabaseServerClient } from './server';
import { isDefaultOwnerEmail } from './admin';

export interface AdminAuthCheck {
  authorized: boolean;
  isDemoMode: boolean;
  userId?: string;
  email?: string;
  isOwner?: boolean;
}

/**
 * Authoritative Data Access Layer check for admin routes and Server Actions.
 * Uses getClaims() to cryptographically verify the JWT rather than trusting cookies alone.
 */
export async function requireAdminSession(): Promise<AdminAuthCheck> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    // Missing env vars must never open admin in production.
    if (process.env.NODE_ENV === 'production') {
      return { authorized: false, isDemoMode: false };
    }
    return {
      authorized: true,
      isDemoMode: true,
      email: 'demo@seabounties.local',
      isOwner: true,
    };
  }

  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) {
    return { authorized: false, isDemoMode: false };
  }

  const claims = data.claims as Record<string, unknown>;
  const userId = typeof claims.sub === 'string' ? claims.sub : undefined;
  const email = typeof claims.email === 'string' ? claims.email : undefined;
  const isOwner = isDefaultOwnerEmail(email);

  if (!isAdminClaims(claims)) {
    return { authorized: false, isDemoMode: false };
  }

  return {
    authorized: true,
    isDemoMode: false,
    userId,
    email,
    isOwner,
  };
}
