/** True when Supabase Auth rejected the request because the CAPTCHA token was missing, used or invalid. */
export function isCaptchaError(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  return error.code === 'captcha_failed' || /captcha/i.test(error.message ?? '');
}

/** Turnstile is enabled only when a site key is configured at build time. */
export function isCaptchaConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim());
}
