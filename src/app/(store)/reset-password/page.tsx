import type { Metadata } from 'next';
import { CustomerResetPasswordForm } from '@/features/auth/components/CustomerResetPasswordForm';

export const metadata: Metadata = {
  title: 'Reset Password — Sea Bounties Karachi',
  description: 'Set a new password for your Sea Bounties customer account.',
  robots: { index: false, follow: false },
};

export default function CustomerResetPasswordPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <CustomerResetPasswordForm />
    </div>
  );
}
