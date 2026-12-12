import { transcribeAndCleanAudio } from '@/lib/ai/provider';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { apiErrorResponse, withApiHandler } from '@/lib/api/withApiHandler';
import { AppError, RateLimitError, UnauthorizedError } from '@/lib/errors/appError';
import {
  checkAiAdminRateLimit,
  checkAiSupportRateLimit,
} from '@/lib/security/rateLimit';
import { requireAdminSession } from '@/lib/supabase/auth';

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB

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
  if (!(file instanceof Blob) || file.size === 0) {
    throw new AppError('VALIDATION_ERROR', 'No audio recording found.', 400);
  }

  if (file.size > MAX_AUDIO_BYTES) {
    throw new AppError('VALIDATION_ERROR', 'Voice note is too long (max 4 MB).', 400);
  }

  const audioBuffer = await file.arrayBuffer();
  const result = await transcribeAndCleanAudio({
    audioBuffer,
    mimeType: file.type || 'audio/webm',
    context,
  });

  if (!result.ok) {
    return apiErrorResponse(result.code, result.message, 503);
  }

  return {
    ok: true,
    provider: result.provider,
    transcript: result.transcript,
  };
});
