import { NextResponse } from 'next/server';
import { API_ROUTE_POLICIES } from '@/lib/api/routePolicies';
import { withApiHandler } from '@/lib/api/withApiHandler';
import { dispatchProactiveCatchAlerts } from '@/features/notifications/services/proactiveAlerts.service';

export const POST = withApiHandler(API_ROUTE_POLICIES.proactiveAlerts, async () => {
  const result = await dispatchProactiveCatchAlerts({ trigger: 'manual' });
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
});
