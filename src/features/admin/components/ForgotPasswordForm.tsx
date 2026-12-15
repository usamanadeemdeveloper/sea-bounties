'use client';

import { type SubmitEvent, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Mail } from 'lucide-react';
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
import { useAuthAbuseReporter } from '@/features/auth/hooks/useAuthAbuseReporter';
import { isCaptchaConfigured, isCaptchaError } from '@/features/auth/lib/captcha';

export function ForgotPasswordForm() {
  const reportAbuse = useAuthAbuseReporter();
  const [email, setEmail] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError('Enter your admin email address.');
      return;
    }

    if (isCaptchaConfigured() && !turnstileToken) {
      setError('Please complete the human verification check.');
      return;
    }

    setError(null);
    setIsPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/auth/callback?next=/admin/reset-password`,
        captchaToken: turnstileToken || undefined,
      });

      if (resetError) {
        reportAbuse(resetError, isCaptchaError(resetError));
        setError(
          isCaptchaError(resetError)
            ? 'Please complete the human verification check.'
            : resetError.message || 'Could not send password reset email.'
        );
        return;
      }

      setSentTo(trimmedEmail);
    } catch {
      setError('Supabase is not configured in .env.local yet.');
    } finally {
      setIsPending(false);
      setResetSignal((n) => n + 1);
    }
  }

  return (
    <Card className="mx-auto max-w-md rounded-2xl border border-sand-200 bg-white p-7 ring-0 shadow-sm">
      <CardHeader className="flex flex-row items-center gap-3 p-0">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean-900 text-white">
          <Mail className="h-5 w-5" />
        </span>
        <div>
          <CardTitle className="text-xl font-bold text-ocean-950">
            Forgot Password
          </CardTitle>
          <CardDescription className="text-xs text-ocean-600">
            We&apos;ll email you a link to set or reset your admin password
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

        {sentTo ? (
          <div className="space-y-4">
            <Alert className="rounded-xl border-emerald-500/30 bg-emerald-500/10 text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <AlertDescription className="text-xs font-medium text-emerald-800">
                Reset link sent to <strong>{sentTo}</strong>. Open the email link to set your new password.
              </AlertDescription>
            </Alert>
            <Link
              href="/admin/login"
              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-sand-200 bg-white text-sm font-semibold text-ocean-950 hover:bg-sand-50"
            >
              Back to Admin Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reset-email" className="text-sm font-semibold text-ocean-950">
                Admin Email
              </Label>
              <Input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>

            <TurnstileWidget onTokenChange={setTurnstileToken} resetSignal={resetSignal} />

            <Button type="submit" size="lg" disabled={isPending} className="w-full">
              {isPending ? 'Sending Link...' : 'Send Reset Link'}
            </Button>

            <div className="text-center">
              <Link
                href="/admin/login"
                className="text-xs font-medium text-ocean-600 hover:underline"
              >
                Back to Admin Sign In
              </Link>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
