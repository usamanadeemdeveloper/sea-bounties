'use client';

import { type SubmitEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Phone } from 'lucide-react';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
import { signUpWithPhonePasswordAction } from '../actions/phoneAuth.action';
import { isCaptchaConfigured, isCaptchaError } from '../lib/captcha';
import { useAuthAbuseReporter } from '../hooks/useAuthAbuseReporter';
import { normalizePkPhoneToE164, phoneToSyntheticEmail } from '../lib/phoneAuth';

interface PhonePasswordFormProps {
  safeNext: string;
  onError: (message: string | null) => void;
}

export function PhonePasswordForm({ safeNext, onError }: PhonePasswordFormProps) {
  const { t } = useLocale();
  const router = useRouter();
  const reportAbuse = useAuthAbuseReporter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [phoneInput, setPhoneInput] = useState('');
  const [password, setPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    onError(null);

    const normalized = normalizePkPhoneToE164(phoneInput);
    if (!normalized) {
      onError(t.auth.invalidPhoneError);
      return;
    }

    if (password.length < 8) {
      onError(t.auth.passwordLengthError);
      return;
    }

    if (isCaptchaConfigured() && !turnstileToken) {
      onError(t.auth.humanCheckError);
      return;
    }

    setIsPending(true);
    try {
      if (mode === 'signup') {
        const result = await signUpWithPhonePasswordAction({
          phone: normalized,
          password,
          turnstileToken,
        });
        if (!result.ok) {
          onError(result.error ?? t.auth.serviceUnavailableError);
          return;
        }
        router.push(safeNext);
        router.refresh();
        return;
      }

      // Supabase verifies this single-use token itself (Auth > Attack Protection).
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: phoneToSyntheticEmail(normalized),
        password,
        options: { captchaToken: turnstileToken || undefined },
      });

      if (error) {
        reportAbuse(error, isCaptchaError(error));
        onError(isCaptchaError(error) ? t.auth.humanCheckError : t.auth.invalidCredentialsError);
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
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <div className="space-y-1.5">
        <Label htmlFor="customer-phone-auth" className="text-xs font-semibold text-ocean-950">
          {t.auth.mobileLabel}
        </Label>
        <Input
          id="customer-phone-auth"
          type="tel"
          required
          value={phoneInput}
          onChange={(e) => setPhoneInput(e.target.value)}
          placeholder="03001234567"
          dir="ltr"
          className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="customer-phone-password" className="text-xs font-semibold text-ocean-950">
          {t.auth.passwordLabel}
        </Label>
        <Input
          id="customer-phone-password"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.auth.passwordPlaceholder}
          className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
        />
      </div>

      <TurnstileWidget onTokenChange={setTurnstileToken} resetSignal={resetSignal} />

      <Button type="submit" size="lg" disabled={isPending} className="w-full">
        <Phone className="h-4 w-4" />
        {isPending
          ? t.auth.pleaseWait
          : mode === 'signup'
            ? t.auth.createAccountWithPhone
            : t.auth.signInWithPhone}
      </Button>

      <div className="pt-1 text-xs">
        <button
          type="button"
          onClick={() => {
            onError(null);
            setMode(mode === 'signup' ? 'signin' : 'signup');
          }}
          className="cursor-pointer font-semibold text-ocean-800 hover:underline"
        >
          {mode === 'signup' ? t.auth.alreadyHaveAccount : t.auth.newCustomerCreate}
        </button>
      </div>
    </form>
  );
}
