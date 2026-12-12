import type { z } from 'zod';
import type { ApiEndpointContract } from '@/lib/api/httpClient';
import type { adminCopilotPlanSchema, speciesAutofillSchema } from '../schemas/ai.schema';

export type AdminCopilotPlan = z.infer<typeof adminCopilotPlanSchema>;
export type SpeciesAutofillResult = z.infer<typeof speciesAutofillSchema>;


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