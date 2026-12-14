import { transcribeAndCleanAudio } from '@/lib/ai/provider';
import { AppError } from '@/lib/errors/appError';

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/aac',
  'audio/flac',
]);

export async function transcribeVoiceUpload({
  file,
  context,
}: {
  file: Blob;
  context: 'admin' | 'support';
}) {
  if (file.size === 0) {
    throw new AppError('VALIDATION_ERROR', 'No audio recording found.', 400);
  }

  if (file.size > MAX_AUDIO_BYTES) {
    throw new AppError('VALIDATION_ERROR', 'Voice note is too long (max 4 MB).', 400);
  }

  const baseMime = ((file.type || 'audio/webm').split(';')[0] ?? 'audio/webm')
    .trim()
    .toLowerCase();

  if (!ALLOWED_AUDIO_MIMES.has(baseMime)) {
    throw new AppError('VALIDATION_ERROR', 'Unsupported audio format.', 400);
  }

  const audioBuffer = await file.arrayBuffer();
  const result = await transcribeAndCleanAudio({
    audioBuffer,
    mimeType: baseMime,
    context,
  });

  if (!result.ok) {
    throw new AppError(result.code, result.message, 503);
  }

  return {
    ok: true as const,
    provider: result.provider,
    transcript: result.transcript,
  };
}
