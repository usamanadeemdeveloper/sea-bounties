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
  preferredProvider?: AiProviderName;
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

export interface ReceiptVerificationResult {
  isReceipt: boolean;
  detectedAmountPkr: number | null;
  transactionId: string | null;
  matchesExpected: boolean;
  summary: string;
}