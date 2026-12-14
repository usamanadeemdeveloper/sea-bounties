interface AdminLoginErrorInput {
  error?: string;
  email?: string;
  signedInCustomerLabel?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/;

function toSafeEmail(email?: string): string | undefined {
  return email && email.length <= 254 && EMAIL_PATTERN.test(email) ? email : undefined;
}

export function getAdminLoginError({
  error,
  email,
  signedInCustomerLabel,
}: AdminLoginErrorInput): string | undefined {
  if (error === 'not_admin') {
    const safeEmail = toSafeEmail(email);
    return safeEmail
      ? `${safeEmail} does not have Harbor Admin access. Ask an existing admin to grant access.`
      : 'Your account does not have Harbor Admin access.';
  }

  if (error === 'oauth_failed') {
    return 'Google sign-in could not be completed. Please try again.';
  }

  if (signedInCustomerLabel) {
    return `You are currently signed in as ${signedInCustomerLabel} (customer). Sign in with an authorized Harbor Admin account below.`;
  }

  return undefined;
}
