import { transcribeVoiceUpload } from '@/features/ai/services/voiceTranscription.service';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { withApiHandler } from '@/lib/api/withApiHandler';
import { AppError, RateLimitError, UnauthorizedError } from '@/lib/errors/appError';
import {
  checkAiAdminRateLimit,
  checkAiSupportRateLimit,
} from '@/lib/security/rateLimit';
import { requireAdminSession } from '@/lib/supabase/auth';

export const POST = withApiHandler(API_ROUTE_POLICIES.aiVoice, async ({ req, clientIp }) => {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    throw new AppError('VALIDATION_ERROR', 'Invalid audio upload.', 400);
  }

  const contextRaw = formData.get('context');
  const context: 'admin' | 'support' = contextRaw === 'admin' ? 'admin' : 'support';

  if (context === 'admin') {
    const auth = await requireAdminSession();
    if (!auth.authorized) {
      throw new UnauthorizedError('Admin session required.');
    }

    const allowed = await checkAiAdminRateLimit(auth.email ?? clientIp);
    if (!allowed) {
      throw new RateLimitError('Too many voice requests. Wait a moment.');
    }
  } else {
    const allowed = await checkAiSupportRateLimit(clientIp);
    if (!allowed) {
      throw new RateLimitError('Too many voice requests. Wait a moment.');
    }
  }

  const file = formData.get('audio');
  if (!(file instanceof Blob)) {
    throw new AppError('VALIDATION_ERROR', 'No audio recording found.', 400);
  }

  return transcribeVoiceUpload({ file, context });
});
