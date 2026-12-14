'use client';

import { type SubmitEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
import { verifyAuthTurnstileAction } from '../actions/verifyTurnstile.action';

export function CustomerResetPasswordForm() {
  const { t } = useLocale();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError(t.auth.passwordLengthError);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.auth.passwordsMismatchError);
      return;
    }

    setIsPending(true);
    try {
      const humanCheck = await verifyAuthTurnstileAction({
        turnstileToken,
        scope: 'customer_auth',
      });
      if (!humanCheck.ok) {
        setError(humanCheck.error ?? t.auth.humanCheckError);
        setIsPending(false);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        setError(updateError.message || t.auth.serviceUnavailableError);
        setIsPending(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/my-orders');
        router.refresh();
      }, 1200);
    } catch {
      setError(t.auth.serviceUnavailableError);
      setIsPending(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md rounded-2xl border border-sand-200 bg-white p-7 ring-0 shadow-sm">
      <CardHeader className="flex flex-row items-center gap-3 p-0">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean-900 text-white">
          <KeyRound className="h-5 w-5" />
        </span>
        <div>
          <CardTitle className="text-xl font-bold text-ocean-950">
            {t.auth.resetTitle}
          </CardTitle>
          <CardDescription className="text-xs text-ocean-600">
            {t.auth.resetSubtitle}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="mt-5 space-y-5 p-0">
        {error && (
          <Alert
            variant="destructive"
            className="rounded-xl border-coral-500/30 bg-coral-500/10 text-coral-600"
          >
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs font-medium text-coral-600">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {success ? (
          <Alert className="rounded-xl border-emerald-500/30 bg-emerald-500/10 text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            <AlertDescription className="text-xs font-medium text-emerald-800">
              {t.auth.passwordUpdatedRedirect}
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="customer-new-password" className="text-sm font-semibold text-ocean-950">
                {t.auth.newPasswordLabel}
              </Label>
              <Input
                id="customer-new-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.auth.passwordPlaceholder}
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customer-confirm-password" className="text-sm font-semibold text-ocean-950">
                {t.auth.confirmPasswordLabel}
              </Label>
              <Input
                id="customer-confirm-password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t.auth.confirmPasswordPlaceholder}
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>

            <TurnstileWidget onTokenChange={setTurnstileToken} />

            <Button type="submit" size="lg" disabled={isPending} className="w-full">
              {isPending ? t.auth.savingPassword : t.auth.saveNewPassword}
            </Button>

            <div className="text-center">
              <Link
                href="/login"
                className="text-xs font-medium text-ocean-600 hover:underline"
              >
                {t.auth.backToSignIn}
              </Link>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
