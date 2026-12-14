import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { uploadAndVerifyPaymentProof } from '@/features/orders/services/paymentProof.service';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { withApiHandler } from '@/lib/api/withApiHandler';
import { AppError } from '@/lib/errors/appError';

export const POST = withApiHandler(API_ROUTE_POLICIES.paymentProof, async ({ req }) => {
  const user = await getCurrentUser();
  if (!user) {
    throw new AppError('UNAUTHORIZED', 'Please sign in to upload payment proof.', 401);
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    throw new AppError('VALIDATION_ERROR', 'Invalid form upload.', 400);
  }

  const orderCode = String(formData.get('orderCode') ?? '').trim();
  const file = formData.get('file');

  if (!orderCode) {
    throw new AppError('VALIDATION_ERROR', 'Order code is required.', 400);
  }

  if (!(file instanceof File) || file.size === 0) {
    throw new AppError('VALIDATION_ERROR', 'Please select a receipt image.', 400);
  }

  return uploadAndVerifyPaymentProof({ user, orderCode, file });
});
