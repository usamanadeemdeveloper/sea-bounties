'use server';

import { headers } from 'next/headers';
import { getClientIpFromHeaders } from '@/lib/security/ip';
import {
  type AuthTurnstileScope,
  verifyHumanTurnstileCheck,
} from '../services/customerAuth.service';

export async function verifyAuthTurnstileAction(input: {
  turnstileToken?: string;
  scope: AuthTurnstileScope;
}): Promise<{ ok: boolean; error?: string }> {
  const reqHeaders = await headers();
  const clientIp = getClientIpFromHeaders(reqHeaders);
  const userAgent = reqHeaders.get('user-agent');

  return verifyHumanTurnstileCheck({
    turnstileToken: input.turnstileToken,
    scope: input.scope,
    clientIp,
    userAgent,
  });
}
