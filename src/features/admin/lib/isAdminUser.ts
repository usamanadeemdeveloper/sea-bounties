import type { User } from '@supabase/supabase-js';

/**
 * Admin access is granted only by `app_metadata.role === 'admin'`, which users
 * cannot edit. The owner email is promoted to this role server-side after the
 * address is verified (see ensureOwnerAdminMetadata); it is never trusted directly.
 */
export function isAdminUser(user: User): boolean {
  return user.app_metadata?.role === 'admin';
}

export function isAdminClaims(claims: Record<string, unknown>): boolean {
  const appMetadata = (claims.app_metadata ?? {}) as Record<string, unknown>;
  return appMetadata.role === 'admin';
}
