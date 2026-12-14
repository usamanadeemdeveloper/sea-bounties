import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/features/admin/components/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Forgot Admin Password',
  robots: { index: false, follow: false },
};

export default function AdminForgotPasswordPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <ForgotPasswordForm />
    </div>
  );
}
