'use server';

import { z } from 'zod';
import { headers } from 'next/headers';
import { createOrderSchema } from '../schemas/order.schema';
import { createOrderFromCheckout } from '../services/orderCreation.service';
import { checkCheckoutRateLimit } from '@/lib/security/rateLimit';
import { verifySignedFormToken, verifyTurnstileToken } from '@/lib/security/botVerification';
import { getClientIpFromHeaders } from '@/lib/security/ip';
import { getIpBlock, recordSecurityStrikeAndTriage } from '@/lib/security/ipThreatAi';
import { blockedMessage, describeLadderOutcome } from '@/lib/security/ladderMessages';
import type { OrderActionState } from '../types/order.types';

export async function createOrderAction(
  _prevState: OrderActionState,
  formData: FormData
): Promise<OrderActionState> {
  const reqHeaders = await headers();
  const clientIp = getClientIpFromHeaders(reqHeaders);

  const block = await getIpBlock(clientIp);
  if (block) {
    return {
      status: 'error',
      code: 'RATE_LIMITED',
      message: blockedMessage(block.expiresAt ? new Date(block.expiresAt).getTime() : null),
    };
  }

  // The signed token is mandatory: omitting it must not skip the timing check.
  const formToken = String(formData.get('formToken') ?? '');
  const timing = verifySignedFormToken(formToken);
  if (
    !timing.valid &&
    (timing.anomaly === 'missing_token' ||
      timing.anomaly === 'too_fast' ||
      timing.anomaly === 'invalid_signature')
  ) {
    const outcome = await recordSecurityStrikeAndTriage({
      ipAddress: clientIp,
      scope: 'checkout',
      signal: 'timing_anomaly',
    });
    return {
      status: 'error',
      code: 'RATE_LIMITED',
      message:
        describeLadderOutcome(outcome) ??
        'Submission was too fast or invalid. Please review your details and try again.',
    };
  }

  const turnstileToken = String(formData.get('turnstileToken') ?? '');
  const turnstile = await verifyTurnstileToken(turnstileToken, clientIp);
  if (!turnstile.success) {
    const outcome = await recordSecurityStrikeAndTriage({
      ipAddress: clientIp,
      scope: 'checkout',
      signal: 'turnstile_failed',
    });
    return {
      status: 'error',
      code: outcome?.action === 'ban' ? 'RATE_LIMITED' : 'VALIDATION_ERROR',
      message:
        describeLadderOutcome(outcome) ??
        'Please complete the human verification check before placing your order.',
    };
  }

  let parsedItems: unknown = [];
  try {
    parsedItems = JSON.parse(String(formData.get('itemsJson') ?? '[]'));
  } catch {
    return { status: 'error', message: 'Invalid basket payload.' };
  }

  const rawPayload = {
    idempotencyKey: String(formData.get('idempotencyKey') ?? ''),
    customerName: String(formData.get('customerName') ?? ''),
    customerPhone: String(formData.get('customerPhone') ?? ''),
    deliveryZoneId: String(formData.get('deliveryZoneId') ?? ''),
    deliveryAddress: String(formData.get('deliveryAddress') ?? ''),
    deliverySlot: String(formData.get('deliverySlot') ?? 'morning_8_12'),
    paymentMethod: String(formData.get('paymentMethod') ?? 'cod'),
    notes: String(formData.get('notes') ?? '') || undefined,
    items: parsedItems,
  };

  const validation = createOrderSchema.safeParse(rawPayload);
  if (!validation.success) {
    const { fieldErrors } = z.flattenError(validation.error);
    return {
      status: 'error',
      code: 'VALIDATION_ERROR',
      message: 'Please fix the highlighted checkout fields.',
      fieldErrors,
    };
  }

  const normalizedPhone = validation.data.customerPhone.replace(/\D/g, '');
  const limit = await checkCheckoutRateLimit({ ip: clientIp, subject: normalizedPhone });

  if (!limit.allowed) {
    return {
      status: 'error',
      code: 'RATE_LIMITED',
      message:
        limit.message ??
        'Too many order attempts in a short time. Please wait a few minutes or message us on WhatsApp.',
    };
  }

  return createOrderFromCheckout(validation.data);
}
