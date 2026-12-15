'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Lock } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { useAdminLogin } from '../hooks/useAdminLogin';
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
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

interface AdminLoginFormProps {
  initialError?: string;
}

export function AdminLoginForm({ initialError }: AdminLoginFormProps) {
  const { state, formAction, isPending } = useAdminLogin();
  const [googlePending, setGooglePending] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const displayError =
    googleError ??
    (state.status === 'error' ? state.message : undefined) ??
    initialError;

  async function handleGoogleSignIn() {
    setGoogleError(null);
    setGooglePending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/admin`,
        },
      });
      if (error) {
        setGoogleError(error.message || 'Could not start Google sign-in.');
        setGooglePending(false);
      }
    } catch {
      setGoogleError('Supabase is not configured in .env.local yet.');
      setGooglePending(false);
    }
  }

  return (
    <Card className="mx-auto max-w-md rounded-2xl border border-sand-200 bg-white p-7 ring-0 shadow-sm">
      <CardHeader className="flex flex-row items-center gap-3 p-0">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean-900 text-white">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <CardTitle className="text-xl font-bold text-ocean-950">
            Harbor Admin Sign In
          </CardTitle>
          <CardDescription className="text-xs text-ocean-600">
            Authorized Sea Bounties Karachi team only
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="mt-5 space-y-5 p-0">
        {displayError && (
          <Alert
            variant="destructive"
            className="rounded-xl border-coral-500/30 bg-coral-500/10 text-coral-600"
          >
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs font-medium text-coral-600">
              {displayError}
            </AlertDescription>
          </Alert>
        )}

        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={googlePending || isPending}
          onClick={handleGoogleSignIn}
          className="w-full gap-2.5 border-sand-200 bg-white font-semibold text-ocean-950 hover:bg-sand-50"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          {googlePending ? 'Redirecting to Google...' : 'Continue with Google'}
        </Button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-sand-200" />
          <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-ocean-900/50">
            or email & password
          </span>
          <div className="flex-grow border-t border-sand-200" />
        </div>

        <form action={formAction} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-semibold text-ocean-950">
              Admin Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="password" className="text-sm font-semibold text-ocean-950">
                Password
              </Label>
              <Link
                href="/admin/forgot-password"
                className="text-xs font-medium text-ocean-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id="password"
              name="password"
              type="password"
              required
              className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
            />
            <p className="text-[11px] leading-snug text-ocean-900/60">
              Signed in with Google before, or just approved? You don&apos;t have a password yet.
              Use <strong>Forgot password?</strong> to set one by email.
            </p>
          </div>

          <TurnstileWidget resetSignal={state} />

          <Button type="submit" size="lg" disabled={isPending || googlePending} className="w-full">
            {isPending ? 'Verifying...' : 'Sign In to Harbor Admin'}
          </Button>

          <p className="text-center text-xs text-ocean-900/70">
            Need access?{' '}
            <Link href="/admin/signup" className="font-semibold text-ocean-700 hover:underline">
              Create an account
            </Link>{' '}
            and the owner will approve it.
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
