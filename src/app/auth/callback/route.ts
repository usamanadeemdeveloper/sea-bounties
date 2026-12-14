import { NextResponse } from 'next/server';
import { sanitizeNextPath } from '@/features/auth/lib/sanitizeNextPath';
import { resolveOAuthCallback } from '@/features/auth/services/authCallback.service';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const nextPath = sanitizeNextPath(requestUrl.searchParams.get('next'), {
    allowAdmin: true,
  });

  const { redirectPath } = await resolveOAuthCallback({ code, nextPath });
  return NextResponse.redirect(new URL(redirectPath, requestUrl.origin));
}
