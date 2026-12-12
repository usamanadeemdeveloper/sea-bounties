import 'server-only';
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

export function isDefaultOwnerEmail(email?: string | null): boolean {
  const owner = process.env.ADMIN_OWNER_EMAIL?.trim().toLowerCase();
  const candidate = email?.trim().toLowerCase();
  return Boolean(owner && candidate && owner === candidate);
}

/**
 * Server-only privileged Supabase client using SUPABASE_SECRET_KEY.
 * Never import this module in Client Components.
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    return null;
  }

  return createClient<Database>(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Ensures the default owner account has `app_metadata.role = 'admin'`
 * so all Supabase RLS policies recognize them immediately.
 */
export async function ensureOwnerAdminMetadata(
  userId: string,
  email?: string | null,
  currentAppMetadata?: Record<string, unknown>
): Promise<boolean> {
  if (!isDefaultOwnerEmail(email)) return false;
  if (currentAppMetadata?.role === 'admin') return true;

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) return false;

  const { error } = await adminClient.auth.admin.updateUserById(userId, {
    app_metadata: {
      ...(currentAppMetadata ?? {}),
      role: 'admin',
    },
  });

  return !error;
}
