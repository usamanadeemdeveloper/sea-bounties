'use client';

import { useState } from 'react';
import { AlertCircle, PackageCheck, ShieldCheck } from 'lucide-react';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmailAuthForm } from './EmailAuthForm';
import { PhonePasswordForm } from './PhonePasswordForm';
import { sanitizeNextPath } from '../lib/sanitizeNextPath';

interface CustomerLoginCardProps {
  nextPath?: string;
  oauthError?: boolean;
}

export function CustomerLoginCard({
  nextPath = '/my-orders',
  oauthError = false,
}: CustomerLoginCardProps) {
  const { t } = useLocale();
  const [isGooglePending, setIsGooglePending] = useState(false);
  const [error, setError] = useState<string | null>(
    oauthError ? t.auth.googleOauthError : null
  );

  const safeNext = sanitizeNextPath(nextPath);

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsGooglePending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
        },
      });
      if (authError) {
        setError(authError.message || t.auth.googleOauthError);
        setIsGooglePending(false);
      }
    } catch {
      setError(t.auth.serviceUnavailableError);
      setIsGooglePending(false);
    }
  };

  return (
    <Card className="mx-auto max-w-md rounded-2xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
      <CardHeader className="flex flex-row items-center gap-3 p-0">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean-900 text-white">
          <PackageCheck className="h-5 w-5" />
        </span>
        <div>
          <CardTitle className="text-xl font-extrabold text-ocean-950">
            {t.auth.title}
          </CardTitle>
          <CardDescription className="text-xs text-ocean-900/70">
            {t.auth.subtitle}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="mt-6 space-y-5 p-0">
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

        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isGooglePending}
          onClick={handleGoogleSignIn}
          className="w-full gap-2.5 border-sand-200 bg-white font-semibold text-ocean-950 hover:bg-sand-50"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
          {isGooglePending ? t.auth.googleConnecting : t.auth.googleButton}
        </Button>

        <div className="relative flex items-center justify-center">
          <span className="h-px w-full bg-sand-200" />
          <span className="bg-white px-3 text-[11px] font-bold uppercase tracking-wider text-ocean-900/45">
            {t.auth.orDivider}
          </span>
          <span className="h-px w-full bg-sand-200" />
        </div>

        <Tabs defaultValue="email" onValueChange={() => setError(null)}>
          <TabsList className="grid w-full grid-cols-2 rounded-xl bg-sand-100 p-1">
            <TabsTrigger value="email" className="rounded-lg text-xs font-bold">
              {t.auth.emailTab}
            </TabsTrigger>
            <TabsTrigger value="phone" className="rounded-lg text-xs font-bold">
              {t.auth.phoneTab}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="email" className="mt-4">
            <EmailAuthForm safeNext={safeNext} onError={setError} />
          </TabsContent>

          <TabsContent value="phone" className="mt-4">
            <PhonePasswordForm safeNext={safeNext} onError={setError} />
          </TabsContent>
        </Tabs>

        <div className="flex items-start gap-2 rounded-xl bg-sand-50 px-3 py-2.5 text-xs text-ocean-900/75">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ocean-700" />
          <span>{t.auth.securityNote}</span>
        </div>
      </CardContent>
    </Card>
  );
}
