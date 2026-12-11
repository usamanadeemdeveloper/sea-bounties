'use client';

import { AlertCircle, Lock } from 'lucide-react';
import { useAdminLogin } from '../hooks/useAdminLogin';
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

export function AdminLoginForm() {
  const { state, formAction, isPending } = useAdminLogin();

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

      <CardContent className="p-0">
        <form action={formAction} className="space-y-5">
          {state.status === 'error' && state.message && (
            <Alert variant="destructive" className="rounded-xl border-coral-500/30 bg-coral-500/10 text-coral-600">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs font-medium text-coral-600">
                {state.message}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-semibold text-ocean-950">
              Admin Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              placeholder="harbor@seabounties.pk"
              className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-semibold text-ocean-950">
              Password
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
            />
          </div>

          <Button type="submit" size="lg" disabled={isPending} className="w-full">
            {isPending ? 'Verifying...' : 'Sign In to Harbor Admin'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
