import { createHmac, timingSafeEqual } from 'node:crypto';
import { type ApiEndpointContract, httpClient } from '@/lib/api/httpClient';

interface TurnstileVerifyRequest {
  secret: string;
  response: string;
  remoteip?: string;
}

interface TurnstileVerifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

type TurnstileEndpoint = ApiEndpointContract<TurnstileVerifyRequest, TurnstileVerifyResponse>;

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const DEFAULT_MIN_ELAPSED_MS = 1500;
const DEFAULT_MAX_AGE_MS = 1000 * 60 * 60 * 4;

function getFormSigningSecret(): string {
  const secret =
    process.env.FORM_SIGNING_SECRET?.trim() ||
    process.env.TURNSTILE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (secret) return secret;

  // Never sign with a publicly known string in production.
  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'Missing form signing secret: set FORM_SIGNING_SECRET, TURNSTILE_SECRET_KEY or SUPABASE_SECRET_KEY.'
    );
  }
  return 'sea-bounties-dev-form-timing-secret';
}

function signIssuedAt(issuedAt: string): string {
  return createHmac('sha256', getFormSigningSecret())
    .update(issuedAt)
    .digest('hex');
}

export function createSignedFormToken(): string {
  const issuedAt = String(Date.now());
  return `${issuedAt}.${signIssuedAt(issuedAt)}`;
}

export type TimingAnomaly = 'missing_token' | 'invalid_signature' | 'too_fast' | 'expired';

export function verifySignedFormToken(
  token: string | null | undefined,
  minElapsedMs = DEFAULT_MIN_ELAPSED_MS,
  maxAgeMs = DEFAULT_MAX_AGE_MS
): { valid: boolean; anomaly?: TimingAnomaly; elapsedMs?: number } {
  const trimmed = token?.trim() ?? '';
  if (!trimmed) {
    return { valid: false, anomaly: 'missing_token' };
  }

  const [issuedAtStr, signature] = trimmed.split('.');
  if (!issuedAtStr || !signature) {
    return { valid: false, anomaly: 'invalid_signature' };
  }

  const expected = signIssuedAt(issuedAtStr);
  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');

  if (sigBuf.length !== expectedBuf.length || !timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false, anomaly: 'invalid_signature' };
  }

  const issuedAt = Number(issuedAtStr);
  if (!Number.isFinite(issuedAt)) {
    return { valid: false, anomaly: 'invalid_signature' };
  }

  const elapsedMs = Date.now() - issuedAt;
  if (elapsedMs < minElapsedMs) {
    return { valid: false, anomaly: 'too_fast', elapsedMs };
  }
  if (elapsedMs > maxAgeMs) {
    return { valid: false, anomaly: 'expired', elapsedMs };
  }

  return { valid: true, elapsedMs };
}

export async function verifyTurnstileToken(
  token: string | null | undefined,
  clientIp?: string
): Promise<{ success: boolean; skipped?: boolean; errorCodes?: string[] }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) {
    return { success: true, skipped: true };
  }

  const responseToken = token?.trim() ?? '';
  if (!responseToken) {
    return { success: false, errorCodes: ['missing-input-response'] };
  }

  try {
    const result = await httpClient.post<TurnstileEndpoint>(TURNSTILE_VERIFY_URL, {
      secret,
      response: responseToken,
      remoteip: clientIp && clientIp !== 'local' && clientIp !== 'unknown-ip' ? clientIp : undefined,
    });

    return {
      success: Boolean(result.success),
      errorCodes: result['error-codes'],
    };
  } catch {
    // Fail open on transient Cloudflare network outage so real Karachi customers are not blocked
    return { success: true, skipped: true };
  }
}
