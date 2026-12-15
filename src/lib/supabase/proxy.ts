import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isAdminClaims } from '@/features/admin/lib/isAdminUser';
import { sanitizeNextPath } from '@/features/auth/lib/sanitizeNextPath';
import { getClientIpFromHeaders, isTrackableClientIp } from '@/lib/security/ip';
import { lookupActiveBlock } from '@/lib/security/ipBlockLookup';
import { blockedMessage } from '@/lib/security/ladderMessages';

function blockedResponse(request: NextRequest, until: number | null): NextResponse {
  const retryAfter = until === null ? undefined : String(Math.max(60, Math.ceil((until - Date.now()) / 1000)));
  const accept = request.headers.get('accept') ?? '';
  const isPageRequest =
    request.method === 'GET' &&
    !request.nextUrl.pathname.startsWith('/api') &&
    accept.includes('text/html');

  let response: NextResponse;
  if (isPageRequest) {
    const target = new URL('/blocked', request.url);
    target.searchParams.set('until', until === null ? 'permanent' : String(until));
    response = NextResponse.rewrite(target, { status: 429 });
  } else {
    response = NextResponse.json(
      { ok: false, code: 'RATE_LIMITED', message: blockedMessage(until) },
      { status: 429 }
    );
  }

  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Robots-Tag', 'noindex');
  if (retryAfter) response.headers.set('Retry-After', retryAfter);
  return response;
}

export async function updateSession(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabasePublishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Allow demo mode when Supabase env vars are not configured yet
  if (!supabaseUrl || !supabasePublishableKey) {
    return NextResponse.next({ request });
  }

  // Handle Supabase links that land on Site URL (/?code=...) without losing customer vs admin separation
  if (request.nextUrl.pathname === '/' && request.nextUrl.searchParams.has('code')) {
    const callbackUrl = new URL('/auth/callback', request.url);
    callbackUrl.searchParams.set('code', request.nextUrl.searchParams.get('code') ?? '');
    const linkType = request.nextUrl.searchParams.get('type');
    const nextParam = request.nextUrl.searchParams.get('next');
    const safeNext = sanitizeNextPath(nextParam, {
      allowAdmin: true,
      fallback: linkType === 'recovery' ? '/reset-password' : '/my-orders',
    });
    callbackUrl.searchParams.set('next', safeNext);
    return NextResponse.redirect(callbackUrl);
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
        if (headers) {
          Object.entries(headers).forEach(([key, value]) => {
            supabaseResponse.headers.set(key, value);
          });
        }
      },
    },
  });

  // Fast local JWT signature verification via @supabase/ssr getClaims()
  const { data } = await supabase.auth.getClaims();

  // Site-wide enforcement of blocked IPs. Signed-in admins are exempt so an admin can never be locked out.
  const isAdminSession = Boolean(
    data?.claims && isAdminClaims(data.claims as Record<string, unknown>)
  );
  if (!isAdminSession && !request.nextUrl.pathname.startsWith('/blocked')) {
    const clientIp = getClientIpFromHeaders(request.headers);
    if (isTrackableClientIp(clientIp)) {
      const block = await lookupActiveBlock(clientIp);
      if (block) return blockedResponse(request, block.until);
    }
  }
  const isProtectedAdminRoute =
    request.nextUrl.pathname.startsWith('/admin') &&
    !request.nextUrl.pathname.startsWith('/admin/login') &&
    !request.nextUrl.pathname.startsWith('/admin/signup') &&
    !request.nextUrl.pathname.startsWith('/admin/forgot-password') &&
    !request.nextUrl.pathname.startsWith('/admin/reset-password');

  if (isProtectedAdminRoute) {
    if (!data?.claims) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }

    const claims = data.claims as Record<string, unknown>;
    if (!isAdminClaims(claims)) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('error', 'not_admin');
      return NextResponse.redirect(loginUrl);
    }
  }

  return supabaseResponse;
}
