'use server';

import { revalidatePath } from 'next/cache';
import { updateOrderStatusSchema, type AdminActionState } from '../schemas/admin.schema';
import { runAdminMutation } from '../lib/runAdminMutation';

export async function updateOrderStatusAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  return runAdminMutation({
    revalidateCatalog: false,
    parse: () => {
      const rawPaymentStatus = String(formData.get('paymentStatus') ?? '').trim();
      const parsed = updateOrderStatusSchema.safeParse({
        orderId: String(formData.get('orderId') ?? ''),
        status: String(formData.get('status') ?? ''),
        paymentStatus: rawPaymentStatus || undefined,
      });
      return parsed.success
        ? { success: true, data: parsed.data }
        : { success: false, errorMessage: 'Invalid order status.' };
    },
    demoMessage: () => 'Demo mode: status validated.',
    execute: async (supabase, data) => {
      const updatePayload: {
        status: typeof data.status;
        payment_status?: NonNullable<typeof data.paymentStatus>;
      } = {
        status: data.status,
      };
      if (data.paymentStatus) {
        updatePayload.payment_status = data.paymentStatus;
      }

      const { error } = await supabase
        .from('orders')
        .update(updatePayload)
        .eq('id', data.orderId);

      if (error) {
        return { error: 'Failed to update order status.', message: '' };
      }

      revalidatePath('/admin');
      return { message: `Order updated to ${data.status}.` };
    },
  });
}
