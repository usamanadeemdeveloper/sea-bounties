import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getAuthorizedOrderStatus } from '@/features/orders/services/orderStatus.service';

export const dynamic = 'force-dynamic';

interface RouteContext {
  params: Promise<{ code: string }>;
}

export async function GET(_req: Request, context: RouteContext) {
  const [{ code }, user] = await Promise.all([context.params, getCurrentUser()]);

  if (!user) {
    return NextResponse.json(
      { error: 'Authentication required.' },
      { status: 401, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  const payload = await getAuthorizedOrderStatus(user, code);
  if (!payload) {
    return NextResponse.json(
      { error: 'Order not found.' },
      { status: 404, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }

  return NextResponse.json(payload, {
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}
