import type { ZodType } from 'zod';
import { callGemini, openGeminiStream, transcribeWithGemini } from './providers/gemini';
import { callGroq, openGroqStream, transcribeWithGroq } from './providers/groq';
import {
  type AiChatMessage,
  type AiCompletionResult,
  type AiJsonResult,
  type AiProviderName,
  type AiStreamResult,
  type AiVoiceResult,
  type GenerateAiTextOptions,
  type ReceiptVerificationResult,
  type TranscribeAudioOptions,
} from './types';
import { stripJsonCodeFences } from './utils';

export type {
  AiChatMessage,
  AiCompletionResult,
  AiJsonResult,
  AiProviderName,
  AiStreamResult,
  AiVoiceResult,
  GenerateAiTextOptions,
  ReceiptVerificationResult,
  TranscribeAudioOptions,
};

export { verifyPaymentReceiptImage } from './providers/gemini';

const COMPLETION_PROVIDERS: Record<
  AiProviderName,
  (options: GenerateAiTextOptions) => Promise<string | null>
> = {
  gemini: callGemini,
  groq: callGroq,
};

const STREAM_PROVIDERS: Record<
  AiProviderName,
  (options: GenerateAiTextOptions) => Promise<ReadableStream<Uint8Array> | null>
> = {
  gemini: openGeminiStream,
  groq: openGroqStream,
};

/**
 * Generates an AI response using the preferred provider (Gemini by default,
 * or Groq when specified) with automatic failover to the secondary provider.
 */
export async function generateAiCompletion(
  options: GenerateAiTextOptions
): Promise<AiCompletionResult> {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());

  if (!hasGemini && !hasGroq) {
    return {
      ok: false,
      code: 'AI_NOT_CONFIGURED',
      message: 'Add GEMINI_API_KEY or GROQ_API_KEY in .env.local to enable the AI agent.',
    };
  }

  const order: AiProviderName[] =
    options.preferredProvider === 'groq' ? ['groq', 'gemini'] : ['gemini', 'groq'];

  for (const provider of order) {
    const text = await COMPLETION_PROVIDERS[provider](options);
    if (text) {
      return { ok: true, provider, text };
    }
  }

  return {
    ok: false,
    code: 'AI_PROVIDER_ERROR',
    message: 'AI providers are temporarily busy. Please try again in a moment.',
  };
}

/**
 * Generates a JSON-mode AI completion and validates it against a Zod schema.
 */
export async function generateValidatedAiJson<T>(
  options: Omit<GenerateAiTextOptions, 'jsonMode'> & {
    schema: ZodType<T>;
    invalidSchemaMessage?: string;
    parseErrorMessage?: string;
  }
): Promise<AiJsonResult<T>> {
  const { schema, invalidSchemaMessage, parseErrorMessage, ...aiOptions } = options;
  const aiRes = await generateAiCompletion({ ...aiOptions, jsonMode: true });

  if (!aiRes.ok) {
    return { ok: false, code: aiRes.code, status: 503, message: aiRes.message };
  }

  try {
    const parsedJson = JSON.parse(stripJsonCodeFences(aiRes.text));
    const validated = schema.safeParse(parsedJson);
    if (!validated.success) {
      return {
        ok: false,
        code: 'AI_PARSE_ERROR',
        status: 502,
        message: invalidSchemaMessage ?? 'AI returned incomplete data.',
      };
    }
    return { ok: true, provider: aiRes.provider, data: validated.data };
  } catch {
    return {
      ok: false,
      code: 'AI_PARSE_ERROR',
      status: 502,
      message: parseErrorMessage ?? 'Could not parse AI response.',
    };
  }
}

/**
 * Streams AI tokens in real time using the preferred provider (Gemini by default,
 * or Groq when specified) with automatic failover to the secondary provider.
 */
export async function streamAiCompletion(
  options: GenerateAiTextOptions
): Promise<AiStreamResult> {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());

  if (!hasGemini && !hasGroq) {
    return {
      ok: false,
      code: 'AI_NOT_CONFIGURED',
      message: 'Add GEMINI_API_KEY or GROQ_API_KEY in .env.local to enable the AI agent.',
    };
  }

  const order: AiProviderName[] =
    options.preferredProvider === 'groq' ? ['groq', 'gemini'] : ['gemini', 'groq'];

  for (const provider of order) {
    const stream = await STREAM_PROVIDERS[provider](options);
    if (stream) {
      return { ok: true, provider, stream };
    }
  }

  return {
    ok: false,
    code: 'AI_PROVIDER_ERROR',
    message: 'AI providers are temporarily busy. Please try again in a moment.',
  };
}

/**
 * Transcribes Urdu/English voice audio with self-correction resolution
 * using Gemini native audio (primary) and Groq Whisper (fallback).
 */
export async function transcribeAndCleanAudio(
  options: TranscribeAudioOptions
): Promise<AiVoiceResult> {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasGroq = Boolean(process.env.GROQ_API_KEY?.trim());

  if (!hasGemini && !hasGroq) {
    return {
      ok: false,
      code: 'AI_NOT_CONFIGURED',
      message: 'Add GEMINI_API_KEY or GROQ_API_KEY in .env.local to enable voice mode.',
    };
  }

  const geminiTranscript = await transcribeWithGemini(options);
  if (geminiTranscript) {
    return { ok: true, provider: 'gemini', transcript: geminiTranscript };
  }

  const groqTranscript = await transcribeWithGroq(options);
  if (groqTranscript) {
    return { ok: true, provider: 'groq', transcript: groqTranscript };
  }

  return {
    ok: false,
    code: 'AI_PROVIDER_ERROR',
    message: 'Could not transcribe audio right now. Please try again.',
  };
}
