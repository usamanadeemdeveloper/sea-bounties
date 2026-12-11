import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/supabase/auth';
import {
  checkAiAdminRateLimit,
  checkAiSupportRateLimit,
} from '@/lib/security/rateLimit';
import { transcribeAndCleanAudio } from '@/lib/ai/provider';

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(req: Request) {
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { ok: false, code: 'VALIDATION_ERROR', message: 'Invalid audio upload.' },
      { status: 400 }
    );
  }

  const contextRaw = formData.get('context');
  const context: 'admin' | 'support' = contextRaw === 'admin' ? 'admin' : 'support';

  const forwarded = req.headers.get('x-forwarded-for') ?? 'local';
  const clientIp = forwarded.split(',')[0]?.trim() || 'local';

  if (context === 'admin') {
    const auth = await requireAdminSession();
    if (!auth.authorized) {
      return NextResponse.json(
        { ok: false, code: 'UNAUTHORIZED', message: 'Admin session required.' },
        { status: 401 }
      );
    }

    const allowed = await checkAiAdminRateLimit(auth.email ?? clientIp);
    if (!allowed) {
      return NextResponse.json(
        { ok: false, code: 'RATE_LIMITED', message: 'Too many voice requests. Wait a moment.' },
        { status: 429 }
      );
    }
  } else {
    const allowed = await checkAiSupportRateLimit(clientIp);
    if (!allowed) {
      return NextResponse.json(
        { ok: false, code: 'RATE_LIMITED', message: 'Too many voice requests. Wait a moment.' },
        { status: 429 }
      );
    }
  }

  const file = formData.get('audio');
  if (!(file instanceof Blob) || file.size === 0) {
    return NextResponse.json(
      { ok: false, code: 'VALIDATION_ERROR', message: 'No audio recording found.' },
      { status: 400 }
    );
  }

  if (file.size > MAX_AUDIO_BYTES) {
    return NextResponse.json(
      { ok: false, code: 'VALIDATION_ERROR', message: 'Voice note is too long (max 4 MB).' },
      { status: 400 }
    );
  }

  const audioBuffer = await file.arrayBuffer();
  const result = await transcribeAndCleanAudio({
    audioBuffer,
    mimeType: file.type || 'audio/webm',
    context,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, code: result.code, message: result.message },
      { status: 503 }
    );
  }

  return NextResponse.json({
    ok: true,
    provider: result.provider,
    transcript: result.transcript,
  });
}
