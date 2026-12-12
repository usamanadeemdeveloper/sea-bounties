import {
  VOICE_SYSTEM_PROMPT,
  buildReceiptVerificationPrompt,
} from '@/lib/ai/prompts';
import { EXTERNAL_API_ENDPOINTS } from '@/lib/api/endpoints';
import { type ApiEndpointContract, httpClient } from '@/lib/api/httpClient';
import { createSseTextStream } from '../stream';
import {
  type GenerateAiTextOptions,
  type ReceiptVerificationResult,
  type TranscribeAudioOptions,
} from '../types';
import { logAiProviderError, stripJsonCodeFences } from '../utils';

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

type GeminiThinkingLevel = 'MINIMAL' | 'LOW' | 'MEDIUM' | 'HIGH';
type GeminiThinkingConfig =
  | { thinkingBudget: number }
  | { thinkingLevel: GeminiThinkingLevel };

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
    thinkingConfig?: GeminiThinkingConfig;
  };
}

type GeminiGenerateEndpoint = ApiEndpointContract<GeminiRequestBody, GeminiResponseJson>;
type GeminiStreamEndpoint = ApiEndpointContract<
  GeminiRequestBody,
  ReadableStream<Uint8Array>
>;

function getThinkingConfig(
  model: string,
  level: GeminiThinkingLevel
): GeminiThinkingConfig {
  if (model.includes('2.5')) {
    return { thinkingBudget: level === 'MINIMAL' ? 0 : 512 };
  }
  return { thinkingLevel: level };
}

export async function callGemini({
  systemPrompt,
  messages,
  jsonMode = false,
  temperature = 0.3,
  maxTokens = 700,
}: GenerateAiTextOptions): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const url = EXTERNAL_API_ENDPOINTS.gemini.generateContent(model, apiKey);
  const thinkingConfig = jsonMode ? getThinkingConfig(model, 'LOW') : undefined;
  const outputTokenLimit = thinkingConfig ? Math.max(maxTokens, 2048) : maxTokens;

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
          maxOutputTokens: outputTokenLimit,
          ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
          ...(thinkingConfig ? { thinkingConfig } : {}),
        },
      },
      { signal: AbortSignal.timeout(15000) }
    );

    const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch (err) {
    logAiProviderError('gemini', 'generate', err);
    return null;
  }
}

export async function openGeminiStream({
  systemPrompt,
  messages,
  temperature = 0.35,
  maxTokens = 450,
}: GenerateAiTextOptions): Promise<ReadableStream<Uint8Array> | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const url = EXTERNAL_API_ENDPOINTS.gemini.streamGenerateContent(model, apiKey);
  const thinkingConfig = getThinkingConfig(model, 'MINIMAL');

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
          thinkingConfig,
        },
      },
      { signal: AbortSignal.timeout(20000) }
    );

    return createSseTextStream(body, (payload) => {
      const json = JSON.parse(payload) as GeminiResponseJson;
      return json.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    });
  } catch (err) {
    logAiProviderError('gemini', 'stream', err);
    return null;
  }
}

export async function transcribeWithGemini({
  audioBuffer,
  mimeType,
}: TranscribeAudioOptions): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const url = EXTERNAL_API_ENDPOINTS.gemini.generateContent(model, apiKey);
  const base64Audio = Buffer.from(audioBuffer).toString('base64');
  const cleanMime = mimeType.split(';')[0] || 'audio/webm';
  const thinkingConfig = getThinkingConfig(model, 'MINIMAL');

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
          maxOutputTokens: 350,
          thinkingConfig,
        },
      },
      { signal: AbortSignal.timeout(20000) }
    );

    return json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch (err) {
    logAiProviderError('gemini', 'transcribe', err);
    return null;
  }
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

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const url = EXTERNAL_API_ENDPOINTS.gemini.generateContent(model, apiKey);
  const base64Image = Buffer.from(options.imageBuffer).toString('base64');
  const cleanMime = options.mimeType.split(';')[0] || 'image/jpeg';
  const thinkingConfig = getThinkingConfig(model, 'LOW');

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
          maxOutputTokens: 2048,
          responseMimeType: 'application/json',
          thinkingConfig,
        },
      },
      { signal: AbortSignal.timeout(20000) }
    );

    const raw = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!raw) return null;

    const parsed = JSON.parse(stripJsonCodeFences(raw)) as Partial<ReceiptVerificationResult>;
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
  } catch (err) {
    logAiProviderError('gemini', 'receipt_vision', err);
    return null;
  }
}
