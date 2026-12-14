'use server';

import { updateAdminOrderStatus } from '@/features/orders/services/orderStatus.service';
import { parseUpdateOrderStatusForm } from '../lib/adminFormMappers';
import { runAdminMutation } from '../lib/runAdminMutation';
import type { AdminActionState } from '../schemas/admin.schema';

export async function updateOrderStatusAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    revalidateCatalog: false,
    parse: () => parseUpdateOrderStatusForm(formData),
    demoMessage: () => 'Demo mode: status validated.',
    execute: (data) => updateAdminOrderStatus(data),
  });
}
