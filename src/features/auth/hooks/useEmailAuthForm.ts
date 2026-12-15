'use client';

import { type SubmitEvent, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { isCaptchaConfigured, isCaptchaError } from '../lib/captcha';
import { useAuthAbuseReporter } from './useAuthAbuseReporter';

export type EmailAuthMode = 'signin' | 'signup' | 'magic' | 'reset';

interface UseEmailAuthFormParams {
  safeNext: string;
  onError: (message: string | null) => void;
}

export function useEmailAuthForm({ safeNext, onError }: UseEmailAuthFormParams) {
  const { t } = useLocale();
  const router = useRouter();
  const reportAbuse = useAuthAbuseReporter();
  const [mode, setMode] = useState<EmailAuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [resetSignal, setResetSignal] = useState(0);

  const needsPassword = mode === 'signin' || mode === 'signup';

  const switchMode = useCallback(
    (nextMode: EmailAuthMode) => {
      onError(null);
      setInfoMessage(null);
      setMode(nextMode);
    },
    [onError]
  );

  const handleSubmit = useCallback(
    async (e: SubmitEvent<HTMLFormElement>) => {
      e.preventDefault();
      onError(null);
      setInfoMessage(null);

      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        onError(t.auth.invalidEmailError);
        return;
      }

      if (needsPassword && password.length < 8) {
        onError(t.auth.passwordLengthError);
        return;
      }

      if (isCaptchaConfigured() && !turnstileToken) {
        onError(t.auth.humanCheckError);
        return;
      }

      // Supabase verifies this single-use token itself (Auth > Attack Protection).
      const captchaToken = turnstileToken || undefined;
      const authError = (
        error: { code?: string; message?: string; status?: number },
        fallback: string
      ) => {
        reportAbuse(error, isCaptchaError(error));
        onError(isCaptchaError(error) ? t.auth.humanCheckError : error.message || fallback);
      };

      setIsPending(true);
      try {
        const supabase = createSupabaseBrowserClient();

        if (mode === 'reset') {
          const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
            redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
            captchaToken,
          });
          if (error) {
            authError(error, 'Could not send password reset email.');
            return;
          }
          setInfoMessage(
            `Password reset link sent to ${trimmedEmail}. Open the email link to set a new password.`
          );
          return;
        }

        if (mode === 'magic') {
          const { error } = await supabase.auth.signInWithOtp({
            email: trimmedEmail,
            options: {
              emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
              captchaToken,
            },
          });
          if (error) {
            authError(error, 'Could not send sign-in link.');
            return;
          }
          setInfoMessage(`We sent a one-click sign-in link to ${trimmedEmail}.`);
          return;
        }

        if (mode === 'signup') {
          const { data, error } = await supabase.auth.signUp({
            email: trimmedEmail,
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
              captchaToken,
            },
          });
          if (error) {
            authError(error, 'Could not create your account.');
            return;
          }
          if (!data.session) {
            setInfoMessage(
              `Confirmation link sent to ${trimmedEmail}. Please verify your email to continue.`
            );
            return;
          }
          router.push(safeNext);
          router.refresh();
          return;
        }

        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
          options: { captchaToken },
        });
        if (error) {
          authError(error, 'Invalid email or password.');
          return;
        }

        router.push(safeNext);
        router.refresh();
      } catch {
        onError(t.auth.serviceUnavailableError);
      } finally {
        setIsPending(false);
        setResetSignal((n) => n + 1);
      }
    },
    [email, mode, needsPassword, onError, password, reportAbuse, router, safeNext, t.auth, turnstileToken]
  );

  return {
    mode,
    email,
    setEmail,
    password,
    setPassword,
    setTurnstileToken,
    isPending,
    infoMessage,
    needsPassword,
    resetSignal,
    switchMode,
    handleSubmit,
  };
}
