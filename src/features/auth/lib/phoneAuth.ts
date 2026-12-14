export const PHONE_SYNTHETIC_EMAIL_DOMAIN = 'phone.seabounties.local';

export function normalizePkPhoneToE164(raw: string): string | null {
  const digits = raw.replace(/\D/g, '');
  if (/^03\d{9}$/.test(digits)) {
    return `+92${digits.slice(1)}`;
  }
  if (/^923\d{9}$/.test(digits)) {
    return `+${digits}`;
  }
  if (/^\+[1-9]\d{9,14}$/.test(raw.trim())) {
    return raw.trim();
  }
  return null;
}

export function phoneToSyntheticEmail(e164Phone: string): string {
  const digits = e164Phone.replace(/\D/g, '');
  return `${digits}@${PHONE_SYNTHETIC_EMAIL_DOMAIN}`;
}

export function getCustomerDisplayIdentity(user: {
  email?: string | null;
  phone?: string | null;
  user_metadata?: Record<string, unknown>;
}): { label: string; phone: string } {
  const metadataPhone =
    typeof user.user_metadata?.phone === 'string' ? user.user_metadata.phone : '';
  const phone = user.phone || metadataPhone;
  const realEmail =
    user.email && !user.email.endsWith(`@${PHONE_SYNTHETIC_EMAIL_DOMAIN}`)
      ? user.email
      : '';

  return {
    label: realEmail || phone || 'Customer',
    phone,
  };
}
