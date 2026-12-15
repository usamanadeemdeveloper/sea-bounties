'use client';

import { CheckCircle2, Mail } from 'lucide-react';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
import { useEmailAuthForm } from '../hooks/useEmailAuthForm';

interface EmailAuthFormProps {
  safeNext: string;
  onError: (message: string | null) => void;
}

export function EmailAuthForm({ safeNext, onError }: EmailAuthFormProps) {
  const { t } = useLocale();
  const {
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
  } = useEmailAuthForm({ safeNext, onError });

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {infoMessage && (
        <Alert className="rounded-xl border-emerald-500/30 bg-emerald-500/10 text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <AlertDescription className="text-xs font-medium text-emerald-800">
            {infoMessage}
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="customer-email" className="text-xs font-semibold text-ocean-950">
          {t.auth.emailLabel}
        </Label>
        <Input
          id="customer-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.auth.emailPlaceholder}
          dir="ltr"
          className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
        />
      </div>

      {needsPassword && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="customer-password" className="text-xs font-semibold text-ocean-950">
              {t.auth.passwordLabel}
            </Label>
            {mode === 'signin' && (
              <button
                type="button"
                onClick={() => switchMode('reset')}
                className="cursor-pointer text-xs font-medium text-ocean-700 hover:underline"
              >
                {t.auth.forgotPassword}
              </button>
            )}
          </div>
          <Input
            id="customer-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.auth.passwordPlaceholder}
            className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
          />
        </div>
      )}

      <TurnstileWidget onTokenChange={setTurnstileToken} resetSignal={resetSignal} />

      <Button type="submit" size="lg" disabled={isPending} className="w-full">
        <Mail className="h-4 w-4" />
        {isPending
          ? t.auth.pleaseWait
          : mode === 'reset'
            ? t.auth.sendResetLink
            : mode === 'magic'
              ? t.auth.sendMagicLink
              : mode === 'signup'
                ? t.auth.createAccount
                : t.auth.signInWithEmail}
      </Button>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
        <button
          type="button"
          onClick={() => switchMode(mode === 'signup' ? 'signin' : 'signup')}
          className="cursor-pointer font-semibold text-ocean-800 hover:underline"
        >
          {mode === 'signup' ? t.auth.alreadyHaveAccount : t.auth.newCustomerCreate}
        </button>

        <button
          type="button"
          onClick={() => switchMode(mode === 'magic' || mode === 'reset' ? 'signin' : 'magic')}
          className="cursor-pointer font-medium text-ocean-600 hover:underline"
        >
          {mode === 'magic' || mode === 'reset'
            ? t.auth.backToPasswordSignIn
            : t.auth.emailLinkNoPassword}
        </button>
      </div>
    </form>
  );
}
