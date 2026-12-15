'use server';

import { headers } from 'next/headers';
import { getClientIpFromHeaders } from '@/lib/security/ip';
import { getIpBlock, recordSecurityStrikeAndTriage } from '@/lib/security/ipThreatAi';
import { blockedMessage, describeLadderOutcome } from '@/lib/security/ladderMessages';

/**
 * Sign-in calls go from the browser straight to Supabase, so the browser tells us when Supabase
 * rejected one for CAPTCHA or rate-limit reasons. The IP comes from the request itself, so nobody
 * can report abuse on behalf of someone else. A first, plain warning is silent: only a final
 * warning or a block is worth interrupting an honest user for.
 */
export async function reportAuthAbuseAction(): Promise<{ message: string | null }> {
  const ip = getClientIpFromHeaders(await headers());

  const block = await getIpBlock(ip);
  if (block) {
    return {
      message: blockedMessage(block.expiresAt ? new Date(block.expiresAt).getTime() : null),
    };
  }

  const outcome = await recordSecurityStrikeAndTriage({
    ipAddress: ip,
    scope: 'customer_auth',
    signal: 'auth_abuse',
  });

  if (!outcome || outcome.action === 'warn' || outcome.action === 'none') {
    return { message: null };
  }
  return { message: describeLadderOutcome(outcome) };
}
