import { VOICE_SYSTEM_PROMPT } from '@/lib/ai/prompts';
import { EXTERNAL_API_ENDPOINTS } from '@/lib/api/endpoints';
import { type ApiEndpointContract, httpClient } from '@/lib/api/httpClient';
import { createSseTextStream } from '../stream';
import {
  type GenerateAiTextOptions,
  type TranscribeAudioOptions,
} from '../types';
import { logAiProviderError } from '../utils';

const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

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

type GroqChatEndpoint = ApiEndpointContract<GroqRequestBody, GroqResponseJson>;
type GroqStreamEndpoint = ApiEndpointContract<
  GroqRequestBody,
  ReadableStream<Uint8Array>
>;
type GroqTranscriptionEndpoint = ApiEndpointContract<
  FormData,
  GroqTranscriptionResponse
>;

export async function callGroq({
  systemPrompt,
  messages,
  jsonMode = false,
  temperature = 0.3,
  maxTokens = 700,
}: GenerateAiTextOptions): Promise<string | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;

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
  } catch (err) {
    logAiProviderError('groq', 'generate', err);
    return null;
  }
}

export async function openGroqStream({
  systemPrompt,
  messages,
  temperature = 0.35,
  maxTokens = 450,
}: GenerateAiTextOptions): Promise<ReadableStream<Uint8Array> | null> {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;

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
  } catch (err) {
    logAiProviderError('groq', 'stream', err);
    return null;
  }
}

export async function transcribeWithGroq({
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
      maxTokens: 350,
    });

    return cleaned || rawText;
  } catch (err) {
    logAiProviderError('groq', 'transcribe', err);
    return null;
  }
}
