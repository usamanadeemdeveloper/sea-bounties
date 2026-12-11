import { NextResponse } from 'next/server';
import { requireAdminSession } from '@/lib/supabase/auth';
import { dispatchProactiveCatchAlerts } from '@/features/notifications/services/proactiveAlerts.service';

export async function POST(req: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = req.headers.get('authorization');
  const isSecretAuthorized = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);

  if (!isSecretAuthorized) {
    const adminAuth = await requireAdminSession();
    if (!adminAuth.authorized) {
      return NextResponse.json({ ok: false, message: 'Unauthorized' }, { status: 401 });
    }
  }

  const result = await dispatchProactiveCatchAlerts({ trigger: 'manual' });
  return NextResponse.json(result, { status: result.ok ? 200 : 503 });
}
