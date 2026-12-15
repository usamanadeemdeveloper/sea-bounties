'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';
import { TurnstileWidget } from '@/components/security/TurnstileWidget';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signupAdminAction } from '../actions/signup.action';
import type { AdminActionState } from '../schemas/admin.schema';

const INITIAL_STATE: AdminActionState = { status: 'idle' };

export function AdminSignupForm() {
  const [state, formAction, isPending] = useActionState(signupAdminAction, INITIAL_STATE);

  return (
    <Card className="mx-auto max-w-md rounded-2xl border border-sand-200 bg-white p-7 ring-0 shadow-sm">
      <CardHeader className="flex flex-row items-center gap-3 p-0">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean-900 text-white">
          <UserPlus className="h-5 w-5" />
        </span>
        <div>
          <CardTitle className="text-xl font-bold text-ocean-950">
            Request Admin Access
          </CardTitle>
          <CardDescription className="text-xs text-ocean-600">
            Create an account with email &amp; password. The owner approves access.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="mt-5 space-y-5 p-0">
        {state.status === 'error' && state.message && (
          <Alert
            variant="destructive"
            className="rounded-xl border-coral-500/30 bg-coral-500/10 text-coral-600"
          >
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs font-medium text-coral-600">
              {state.message}
            </AlertDescription>
          </Alert>
        )}

        {state.status === 'success' ? (
          <div className="space-y-4">
            <Alert className="rounded-xl border-emerald-500/30 bg-emerald-500/10 text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <AlertDescription className="text-xs font-medium text-emerald-800">
                {state.message}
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
          <form action={formAction} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="signup-email" className="text-sm font-semibold text-ocean-950">
                Email
              </Label>
              <Input
                id="signup-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-password" className="text-sm font-semibold text-ocean-950">
                Password
              </Label>
              <Input
                id="signup-password"
                name="password"
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-confirm" className="text-sm font-semibold text-ocean-950">
                Confirm password
              </Label>
              <Input
                id="signup-confirm"
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>

            <TurnstileWidget resetSignal={state} />

            <Button type="submit" size="lg" disabled={isPending} className="w-full">
              {isPending ? 'Creating account...' : 'Create Account'}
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
