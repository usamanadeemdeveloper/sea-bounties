import { verifyTurnstileToken } from '@/lib/security/botVerification';
import { recordSecurityStrikeAndTriage } from '@/lib/security/ipThreatAi';
import { describeLadderOutcome } from '@/lib/security/ladderMessages';
import { checkAdminLoginRateLimit } from '@/lib/security/rateLimit';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { normalizePkPhoneToE164, phoneToSyntheticEmail } from '../lib/phoneAuth';

export type AuthTurnstileScope = 'customer_auth' | 'admin_recovery';

export async function verifyHumanTurnstileCheck(params: {
  turnstileToken?: string;
  scope: AuthTurnstileScope;
  clientIp: string;
  userAgent: string | null;
}): Promise<{ ok: boolean; error?: string }> {
  const limit = await checkAdminLoginRateLimit({ ip: params.clientIp });
  if (!limit.allowed) {
    return {
      ok: false,
      error: limit.message ?? 'Too many attempts. Please wait a few minutes before trying again.',
    };
  }

  const turnstile = await verifyTurnstileToken(params.turnstileToken, params.clientIp);
  if (!turnstile.success) {
    const outcome = await recordSecurityStrikeAndTriage({
      ipAddress: params.clientIp,
      scope: params.scope,
      signal: 'turnstile_failed',
    });
    return {
      ok: false,
      error:
        describeLadderOutcome(outcome) ??
        'Please complete the human verification check before continuing.',
    };
  }

  return { ok: true };
}

export async function registerCustomerWithPhonePassword(input: {
  phone: string;
  password: string;
}): Promise<{ ok: boolean; error?: string }> {
  const e164Phone = normalizePkPhoneToE164(input.phone);
  if (!e164Phone) {
    return {
      ok: false,
      error: 'Enter a valid Pakistani mobile number (e.g. 03001234567 or +923001234567).',
    };
  }

  if (input.password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' };
  }

  const adminClient = createSupabaseAdminClient();
  const serverClient = await createSupabaseServerClient();
  if (!adminClient || !serverClient) {
    return { ok: false, error: 'Authentication service is unavailable right now.' };
  }

  const syntheticEmail = phoneToSyntheticEmail(e164Phone);

  const { error: createError } = await adminClient.auth.admin.createUser({
    email: syntheticEmail,
    password: input.password,
    email_confirm: true,
    user_metadata: {
      phone: e164Phone,
      auth_type: 'phone_password',
    },
  });

  if (createError) {
    const message = createError.message.toLowerCase();
    if (message.includes('already') || message.includes('registered') || message.includes('exists')) {
      return {
        ok: false,
        error: 'An account with this mobile number already exists. Please sign in instead.',
      };
    }
    return { ok: false, error: createError.message || 'Could not create your account.' };
  }

  // The Turnstile token was already consumed by our own check, and Supabase CAPTCHA would
  // reject a reused token on a password sign-in. Mint a one-time login for the account we
  // just created instead; verifyOtp is not CAPTCHA-protected.
  const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
    type: 'magiclink',
    email: syntheticEmail,
  });
  const tokenHash = linkData?.properties?.hashed_token;
  if (linkError || !tokenHash) {
    return { ok: false, error: 'Account created. Please sign in with your mobile number and password.' };
  }

  const { error: signInError } = await serverClient.auth.verifyOtp({
    type: 'magiclink',
    token_hash: tokenHash,
  });

  if (signInError) {
    return { ok: false, error: 'Account created. Please sign in with your mobile number and password.' };
  }

  return { ok: true };
}
