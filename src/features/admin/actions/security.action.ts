'use server';

import { banIpSchema, unbanIpSchema, type AdminActionState } from '../schemas/admin.schema';
import { runAdminMutation } from '../lib/runAdminMutation';

export async function banIpAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => {
      const rawHours = formData.get('durationHours');
      const parsed = banIpSchema.safeParse({
        ipAddress: String(formData.get('ipAddress') ?? ''),
        reason: String(formData.get('reason') ?? ''),
        durationHours: rawHours === null || rawHours === '' ? null : rawHours,
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Enter a valid IP address and ban reason.' };
    },
    demoMessage: (data) => `Demo mode: IP ${data.ipAddress} ban validated.`,
    execute: async (supabase, data) => {
      const expiresAt =
        data.durationHours !== null
          ? new Date(Date.now() + data.durationHours * 60 * 60 * 1000).toISOString()
          : null;

      const { error } = await supabase.from('blocked_ips').upsert(
        {
          ip_address: data.ipAddress,
          reason: data.reason,
          banned_by: 'admin',
          strikes: 1,
          is_active: true,
          banned_at: new Date().toISOString(),
          expires_at: expiresAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'ip_address' }
      );

      return error
        ? { error: 'Could not ban IP address.', message: '' }
        : { message: `Blocked IP ${data.ipAddress}.` };
    },
  });
}

export async function unbanIpAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => {
      const parsed = unbanIpSchema.safeParse({
        ipAddress: String(formData.get('ipAddress') ?? ''),
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Valid IP address is required.' };
    },
    demoMessage: (data) => `Demo mode: IP ${data.ipAddress} unbanned.`,
    execute: async (supabase, data) => {
      const now = new Date().toISOString();
      const { error } = await supabase
        .from('blocked_ips')
        .update({
          is_active: false,
          expires_at: now,
          updated_at: now,
        })
        .eq('ip_address', data.ipAddress);

      if (error) {
        return { error: 'Could not unban IP address.', message: '' };
      }

      await supabase
        .from('checkout_rate_limits')
        .update({ strike_count: 0, attempt_count: 0, updated_at: now })
        .eq('ip_address', data.ipAddress);

      return { message: `Unbanned IP ${data.ipAddress} and reset strikes.` };
    },
  });
}
