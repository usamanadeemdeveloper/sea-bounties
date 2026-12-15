import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isAdminClaims } from '@/features/admin/lib/isAdminUser';
import { sanitizeNextPath } from '@/features/auth/lib/sanitizeNextPath';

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
