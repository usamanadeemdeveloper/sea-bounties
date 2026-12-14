'use server';

import {
  banIpAddress,
  unbanIpAddress,
} from '@/features/admin/services/security.service';
import {
  parseBanIpForm,
  parseUnbanIpForm,
} from '../lib/adminFormMappers';
import { runAdminMutation } from '../lib/runAdminMutation';
import type { AdminActionState } from '../schemas/admin.schema';

export async function banIpAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => parseBanIpForm(formData),
    demoMessage: (data) => `Demo mode: IP ${data.ipAddress} ban validated.`,
    execute: (data) => banIpAddress(data),
  });
}

export async function unbanIpAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    parse: () => parseUnbanIpForm(formData),
    demoMessage: (data) => `Demo mode: IP ${data.ipAddress} unbanned.`,
    execute: (data) => unbanIpAddress(data.ipAddress),
  });
}
