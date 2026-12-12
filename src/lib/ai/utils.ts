import { HttpError } from '@/lib/api/httpClient';
import type { AiProviderName } from './types';

export function logAiProviderError(provider: AiProviderName, operation: string, err: unknown) {
    if (err instanceof HttpError) {
        console.error(`[AI:${provider}:${operation}] HTTP ${err.status}: ${err.message}`);
        return;
    }
    console.error(`[AI:${provider}:${operation}]`, err);
}

export function stripJsonCodeFences(raw: string): string {
    const trimmed = raw.trim();
    if (!trimmed.startsWith('```')) return trimmed;
    return trimmed
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '')
        .trim();
}