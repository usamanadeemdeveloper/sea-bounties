import type { z } from 'zod';
import type { ApiEndpointContract } from '@/lib/api/httpClient';
import type {
  adminCopilotPlanSchema,
  copilotMessageSchema,
  speciesAutofillSuccessSchema,
} from '../schemas/ai.schema';

export type AdminCopilotPlan = z.infer<typeof adminCopilotPlanSchema>;
export type CopilotChatMessage = z.infer<typeof copilotMessageSchema>;
export type SpeciesAutofillResult = z.infer<typeof speciesAutofillSuccessSchema>;

export type CopilotModalPrefill =
  | {
      type: 'species';
      data: {
        name: string;
        localName: string;
        categoryId: string;
        originWaters: string;
        tasteProfile: string;
        description: string;
        allowedCutIds: string[];
      };
    }
  | {
      type: 'category';
      data: {
        name: string;
        description: string;
      };
    }
  | {
      type: 'batch';
      data: {
        speciesId: string;
        harborSource: string;
        pricePerKgPkr: number;
        totalGrams: number;
      };
    }
  | {
      type: 'restock';
      data: {
        batchId: string;
        remainingGrams: number;
        pricePerKgPkr?: number;
      };
    };

export interface SupportConciergeRequest {
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
  }>;
}

export interface VoiceTranscribeResponse {
  ok: boolean;
  provider?: 'gemini' | 'groq';
  transcript?: string;
  message?: string;
}

export interface AdminAutofillSpeciesRequest {
  mode: 'autofill_species';
  prompt: string;
}

export interface AdminAutofillSpeciesResponse {
  ok: boolean;
  provider?: 'gemini' | 'groq';
  data?: SpeciesAutofillResult;
}

export interface AdminCopilotCommandRequest {
  mode: 'command';
  prompt: string;
  messages?: CopilotChatMessage[];
}

export interface AdminCopilotCommandResponse {
  ok: boolean;
  provider?: 'gemini' | 'groq';
  plan?: AdminCopilotPlan;
  message?: string;
}

export type AdminAutofillSpeciesEndpoint = ApiEndpointContract<
  AdminAutofillSpeciesRequest,
  AdminAutofillSpeciesResponse
>;

export type AdminCopilotCommandEndpoint = ApiEndpointContract<
  AdminCopilotCommandRequest,
  AdminCopilotCommandResponse
>;

export type SupportConciergeEndpoint = ApiEndpointContract<
  SupportConciergeRequest,
  ReadableStream<Uint8Array>
>;

export type VoiceTranscribeEndpoint = ApiEndpointContract<FormData, VoiceTranscribeResponse>;
