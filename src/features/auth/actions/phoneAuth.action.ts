'use server';

import { verifyAuthTurnstileAction } from './verifyTurnstile.action';
import { registerCustomerWithPhonePassword } from '../services/customerAuth.service';

export async function signUpWithPhonePasswordAction(input: {
  phone: string;
  password: string;
  turnstileToken?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const humanCheck = await verifyAuthTurnstileAction({
    turnstileToken: input.turnstileToken,
    scope: 'customer_auth',
  });
  if (!humanCheck.ok) {
    return { ok: false, error: humanCheck.error };
  }

  return registerCustomerWithPhonePassword({
    phone: input.phone,
    password: input.password,
  });
}
