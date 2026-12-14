'use client';

import { type SubmitEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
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
import { verifyAuthTurnstileAction } from '@/features/auth/actions/verifyTurnstile.action';

export function ResetPasswordForm() {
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
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsPending(true);
    try {
      const humanCheck = await verifyAuthTurnstileAction({
        turnstileToken,
        scope: 'admin_recovery',
      });
      if (!humanCheck.ok) {
        setError(humanCheck.error ?? 'Please complete the human verification check.');
        setIsPending(false);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password });

      if (updateError) {
        setError(
          updateError.message ||
            'Recovery link expired or invalid. Request a new password reset from /admin/login.'
        );
        setIsPending(false);
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/admin');
        router.refresh();
      }, 1200);
    } catch {
      setError('Could not connect to Supabase Auth.');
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
            Set Admin Password
          </CardTitle>
          <CardDescription className="text-xs text-ocean-600">
            Choose a password for your Harbor Admin email sign-in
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
              Password saved! Redirecting you to Harbor Admin...
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-password" className="text-sm font-semibold text-ocean-950">
                New Password
              </Label>
              <Input
                id="new-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm-password" className="text-sm font-semibold text-ocean-950">
                Confirm Password
              </Label>
              <Input
                id="confirm-password"
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>

            <TurnstileWidget onTokenChange={setTurnstileToken} />

            <Button type="submit" size="lg" disabled={isPending} className="w-full">
              {isPending ? 'Saving Password...' : 'Save Password & Continue'}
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
