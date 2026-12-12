'use server';

import { z } from 'zod';
import { headers } from 'next/headers';
import { updateTag } from 'next/cache';
import { after } from 'next/server';
import { createOrderSchema } from '../schemas/order.schema';
import { executeAtomicOrder } from '../repositories/order.repository';
import { DAILY_CATCH_CACHE_TAG } from '@/features/catalog/repositories/catalog.repository';
import { checkCheckoutRateLimit } from '@/lib/security/rateLimit';
import { verifySignedFormToken, verifyTurnstileToken } from '@/lib/security/botVerification';
import { isIpBlocked, recordSecurityStrikeAndTriage } from '@/lib/security/ipThreatAi';
import { dispatchProactiveCatchAlerts } from '@/features/notifications/services/proactiveAlerts.service';
import type { OrderActionState } from '../types/order.types';

export async function createOrderAction(
  _prevState: OrderActionState,
  formData: FormData
): Promise<OrderActionState> {
  const reqHeaders = await headers();
  const forwardedFor = reqHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown-ip';
  const userAgent = reqHeaders.get('user-agent');

  if (await isIpBlocked(forwardedFor)) {
    return {
      status: 'error',
      code: 'RATE_LIMITED',
      message: 'Your IP address is temporarily restricted due to unusual traffic. Please contact us on WhatsApp.',
    };
  }

  const formToken = String(formData.get('formToken') ?? '');
  if (formToken) {
    const timing = verifySignedFormToken(formToken);
    if (!timing.valid && (timing.anomaly === 'too_fast' || timing.anomaly === 'invalid_signature')) {
      after(async () => {
        await recordSecurityStrikeAndTriage({
          ipAddress: forwardedFor,
          scope: 'checkout',
          signal: 'timing_anomaly',
          userAgent,
        });
      });
      return {
        status: 'error',
        code: 'RATE_LIMITED',
        message: 'Submission was too fast or invalid. Please review your details and try again.',
      };
    }
  }

  const turnstileToken = String(formData.get('turnstileToken') ?? '');
  const turnstile = await verifyTurnstileToken(turnstileToken, forwardedFor);
  if (!turnstile.success) {
    after(async () => {
      await recordSecurityStrikeAndTriage({
        ipAddress: forwardedFor,
        scope: 'checkout',
        signal: 'turnstile_failed',
        userAgent,
      });
    });
    return {
      status: 'error',
      code: 'VALIDATION_ERROR',
      message: 'Please complete the human verification check before placing your order.',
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
  const allowed = await checkCheckoutRateLimit(`${forwardedFor}:${normalizedPhone}`);

  if (!allowed) {
    return {
      status: 'error',
      code: 'RATE_LIMITED',
      message: 'Too many order attempts in a short time. Please wait a few minutes or message us on WhatsApp.',
    };
  }

  const result = await executeAtomicOrder(validation.data);
  if (result.error || !result.data) {
    return {
      status: 'error',
      code: result.code ?? 'DATABASE_ERROR',
      message: result.error ?? 'Order failed.',
    };
  }

  updateTag(DAILY_CATCH_CACHE_TAG);

  const orderedBatchIds = [...new Set(validation.data.items.map((item) => item.batchId))];
  after(async () => {
    await dispatchProactiveCatchAlerts({
      trigger: 'low_stock_order',
      batchIds: orderedBatchIds,
    });
  });

  return {
    status: 'success',
    orderCode: result.data.orderCode,
    totalPkr: result.data.totalPkr,
    message: 'Order confirmed!',
  };
}
