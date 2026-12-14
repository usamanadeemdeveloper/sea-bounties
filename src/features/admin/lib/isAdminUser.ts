import type { User } from '@supabase/supabase-js';
import { isDefaultOwnerEmail } from '@/lib/supabase/admin';

export function isAdminUser(user: User): boolean {
  if (user.app_metadata?.role === 'admin') return true;

  // Email-based owner access only counts once the address is verified.
  return Boolean(user.email_confirmed_at) && isDefaultOwnerEmail(user.email);
}

export function isAdminClaims(claims: Record<string, unknown>): boolean {
  const appMetadata = (claims.app_metadata ?? {}) as Record<string, unknown>;
  if (appMetadata.role === 'admin') return true;

  const email = typeof claims.email === 'string' ? claims.email : undefined;
  const userMetadata = (claims.user_metadata ?? {}) as Record<string, unknown>;
  const isEmailUnverified = userMetadata.email_verified === false;

  return !isEmailUnverified && isDefaultOwnerEmail(email);
}
