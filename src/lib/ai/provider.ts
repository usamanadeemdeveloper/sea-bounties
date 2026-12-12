import type { ZodType } from 'zod';
import {
  VOICE_SYSTEM_PROMPT,
  buildReceiptVerificationPrompt,
} from '@/lib/ai/prompts';
import { EXTERNAL_API_ENDPOINTS } from '@/lib/api/endpoints';
import { type ApiEndpointContract, httpClient } from '@/lib/api/httpClient';

export type AiProviderName = 'gemini' | 'groq';

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface GenerateAiTextOptions {
  systemPrompt: string;
  messages: AiChatMessage[];
  jsonMode?: boolean;
  temperature?: number;
  maxTokens?: number;
}

export type AiCompletionResult =
  | {
      ok: true;
      provider: AiProviderName;
      text: string;
    }
  | {
      ok: false;
      code: 'AI_NOT_CONFIGURED' | 'AI_PROVIDER_ERROR';
      message: string;
    };

export type AiStreamResult =
  | {
      ok: true;
      provider: AiProviderName;
      stream: ReadableStream<Uint8Array>;
    }
  | {
      ok: false;
      code: 'AI_NOT_CONFIGURED' | 'AI_PROVIDER_ERROR';
      message: string;
    };

interface GeminiResponseJson {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
}

type GeminiPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

interface GeminiRequestBody {
  system_instruction: { parts: Array<{ text: string }> };
  contents: Array<{ role: 'user' | 'model'; parts: GeminiPart[] }>;
  generationConfig: {
    temperature: number;
    maxOutputTokens: number;
    responseMimeType?: string;
  };
}

interface GroqResponseJson {
  choices?: Array<{ message?: { content?: string } }>;
}

interface GroqTranscriptionResponse {
  text?: string;
}

interface GroqRequestBody {
  model: string;
  temperature: number;
  max_tokens: number;
  stream?: boolean;
  response_format?: { type: 'json_object' };
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
}

type GeminiGenerateEndpoint = ApiEndpointContract<GeminiRequestBody, GeminiResponseJson>;
type GeminiStreamEndpoint = ApiEndpointContract<
  GeminiRequestBody,
  ReadableStream<Uint8Array>
>;
type GroqChatEndpoint = ApiEndpointContract<GroqRequestBody, GroqResponseJson>;
type GroqStreamEndpoint = ApiEndpointContract<
  GroqRequestBody,
  ReadableStream<Uint8Array>
>;
type GroqTranscriptionEndpoint = ApiEndpointContract<
  FormData,
  GroqTranscriptionResponse
>;

async function callGemini({
  systemPrompt,
  messages,
  jsonMode = false,
  temperature = 0.3,
  maxTokens = 700,
}: GenerateAiTextOptions): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const url = EXTERNAL_API_ENDPOINTS.gemini.generateContent(model, apiKey);

  try {
    const json = await httpClient.post<GeminiGenerateEndpoint>(
      url,
      {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
          ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
        },
      },
      { signal: AbortSignal.timeout(15000) }
    );

    const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  }
}

async function callGroq({
  systemPrompt,
  messages,
  jsonMode = false,
  temperature = 0.3,
  maxTokens = 700,
}: GenerateAiTextOptions): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile';

  try {
    const json = await httpClient.post<GroqChatEndpoint>(
      EXTERNAL_API_ENDPOINTS.groq.chatCompletions,
      {
        model,
        temperature,
        max_tokens: maxTokens,
        ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      },
      {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(15000),
      }
    );

    const text = json.choices?.[0]?.message?.content?.trim();
    return text || null;
  } catch {
    return null;
  }
}

function createSseTextStream(
  upstreamBody: ReadableStream<Uint8Array>,
  extractToken: (jsonLine: string) => string
): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = '';

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstreamBody.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line.startsWith('data:')) continue;
            const payload = line.slice(5).trim();
            if (!payload || payload === '[DONE]') continue;

            try {
              const token = extractToken(payload);
              if (token) {
                controller.enqueue(encoder.encode(token));
              }
            } catch {
              // Ignore partial/malformed SSE chunk
            }
          }
        }
      } finally {
        reader.releaseLock();
        controller.close();
      }
    },
  });
}

async function openGeminiStream({
  systemPrompt,
  messages,
  temperature = 0.35,
  maxTokens = 450,
}: GenerateAiTextOptions): Promise<ReadableStream<Uint8Array> | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const url = EXTERNAL_API_ENDPOINTS.gemini.streamGenerateContent(model, apiKey);

  try {
    const body = await httpClient.postStream<GeminiStreamEndpoint>(
      url,
      {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      },
      { signal: AbortSignal.timeout(20000) }
    );

    return createSseTextStream(body, (payload) => {
      const json = JSON.parse(payload) as GeminiResponseJson;
      return json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    });
  } catch {
    return null;
  }
}

async function openGroqStream({
  systemPrompt,
  messages,
  temperature = 0.35,
  maxTokens = 450,
}: GenerateAiTextOptions): Promise<ReadableStream<Uint8Array> | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile';

  try {
    const body = await httpClient.postStream<GroqStreamEndpoint>(
      EXTERNAL_API_ENDPOINTS.groq.chatCompletions,
      {
        model,
        stream: true,
        temperature,
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      },
      {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(20000),
      }
    );

    return createSseTextStream(body, (payload) => {
      const json = JSON.parse(payload) as {
        choices?: Array<{ delta?: { content?: string } }>;
      };
      return json.choices?.[0]?.delta?.content ?? '';
    });
  } catch {
    return null;
  }
}

/**
 * Generates an AI response using Google Gemini (primary free tier)
 * with automatic failover to Groq on rate limit, outage, or missing Gemini key.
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

  const geminiText = await callGemini(options);
  if (geminiText) {
    return { ok: true, provider: 'gemini', text: geminiText };
  }

  const groqText = await callGroq(options);
  if (groqText) {
    return { ok: true, provider: 'groq', text: groqText };
  }

  return {
    ok: false,
    code: 'AI_PROVIDER_ERROR',
    message: 'AI providers are temporarily busy. Please try again in a moment.',
  };
}

export type AiJsonResult<T> =
  | {
      ok: true;
      provider: AiProviderName;
      data: T;
    }
  | {
      ok: false;
      code: 'AI_NOT_CONFIGURED' | 'AI_PROVIDER_ERROR' | 'AI_PARSE_ERROR';
      status: 502 | 503;
      message: string;
    };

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
    const parsedJson = JSON.parse(aiRes.text);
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
 * Streams AI tokens in real time (Gemini SSE primary, Groq SSE fallback).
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

  const geminiStream = await openGeminiStream(options);
  if (geminiStream) {
    return { ok: true, provider: 'gemini', stream: geminiStream };
  }

  const groqStream = await openGroqStream(options);
  if (groqStream) {
    return { ok: true, provider: 'groq', stream: groqStream };
  }

  return {
    ok: false,
    code: 'AI_PROVIDER_ERROR',
    message: 'AI providers are temporarily busy. Please try again in a moment.',
  };
}

export interface TranscribeAudioOptions {
  audioBuffer: ArrayBuffer;
  mimeType: string;
  context: 'admin' | 'support';
}

export type AiVoiceResult =
  | {
      ok: true;
      provider: AiProviderName;
      transcript: string;
    }
  | {
      ok: false;
      code: 'AI_NOT_CONFIGURED' | 'AI_PROVIDER_ERROR';
      message: string;
    };

async function transcribeWithGemini({
  audioBuffer,
  mimeType,
}: TranscribeAudioOptions): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const url = EXTERNAL_API_ENDPOINTS.gemini.generateContent(model, apiKey);
  const base64Audio = Buffer.from(audioBuffer).toString('base64');
  const cleanMime = mimeType.split(';')[0] || 'audio/webm';

  try {
    const json = await httpClient.post<GeminiGenerateEndpoint>(
      url,
      {
        system_instruction: { parts: [{ text: VOICE_SYSTEM_PROMPT }] },
        contents: [
          {
            role: 'user',
            parts: [
              { inline_data: { mime_type: cleanMime, data: base64Audio } },
              { text: 'Transcribe and resolve any self-corrections into one clean request.' },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 250,
        },
      },
      { signal: AbortSignal.timeout(20000) }
    );

    return json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

async function transcribeWithGroq({
  audioBuffer,
  mimeType,
}: TranscribeAudioOptions): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const cleanMime = mimeType.split(';')[0] || 'audio/webm';
  const ext = cleanMime.includes('mp4') ? 'm4a' : cleanMime.includes('ogg') ? 'ogg' : 'webm';
  const form = new FormData();
  form.append('file', new Blob([audioBuffer], { type: cleanMime }), `voice.${ext}`);
  form.append('model', 'whisper-large-v3-turbo');
  form.append('temperature', '0');

  try {
    const json = await httpClient.postForm<GroqTranscriptionEndpoint>(
      EXTERNAL_API_ENDPOINTS.groq.audioTranscriptions,
      form,
      {
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(20000),
      }
    );

    const rawText = json.text?.trim();
    if (!rawText) return null;

    const cleaned = await callGroq({
      systemPrompt: VOICE_SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `Raw speech transcript: ${rawText}` }],
      temperature: 0.1,
      maxTokens: 250,
    });

    return cleaned || rawText;
  } catch {
    return null;
  }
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

export interface ReceiptVerificationResult {
  isReceipt: boolean;
  detectedAmountPkr: number | null;
  transactionId: string | null;
  matchesExpected: boolean;
  summary: string;
}

/**
 * Uses Gemini Vision to pre-verify uploaded Pakistani bank / JazzCash / Easypaisa
 * payment screenshots against the expected order PKR amount.
 */
export async function verifyPaymentReceiptImage(options: {
  imageBuffer: ArrayBuffer;
  mimeType: string;
  expectedAmountPkr: number;
  methodLabel: string;
}): Promise<ReceiptVerificationResult | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const url = EXTERNAL_API_ENDPOINTS.gemini.generateContent(model, apiKey);
  const base64Image = Buffer.from(options.imageBuffer).toString('base64');
  const cleanMime = options.mimeType.split(';')[0] || 'image/jpeg';

  const systemPrompt = buildReceiptVerificationPrompt(options.expectedAmountPkr);

  try {
    const json = await httpClient.post<GeminiGenerateEndpoint>(
      url,
      {
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [
          {
            role: 'user',
            parts: [
              { inline_data: { mime_type: cleanMime, data: base64Image } },
              {
                text: `Expected payment method: ${options.methodLabel}. Expected total: Rs. ${options.expectedAmountPkr}.`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 300,
          responseMimeType: 'application/json',
        },
      },
      { signal: AbortSignal.timeout(20000) }
    );

    const raw = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<ReceiptVerificationResult>;
    return {
      isReceipt: Boolean(parsed.isReceipt),
      detectedAmountPkr:
        typeof parsed.detectedAmountPkr === 'number' ? parsed.detectedAmountPkr : null,
      transactionId: typeof parsed.transactionId === 'string' ? parsed.transactionId : null,
      matchesExpected: Boolean(parsed.matchesExpected),
      summary:
        typeof parsed.summary === 'string' && parsed.summary.trim()
          ? parsed.summary.trim().slice(0, 180)
          : 'Receipt uploaded for review.',
    };
  } catch {
    return null;
  }
}
