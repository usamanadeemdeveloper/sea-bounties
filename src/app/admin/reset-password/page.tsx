import type { Metadata } from 'next';
import { ResetPasswordForm } from '@/features/admin/components/ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Set Admin Password',
  robots: { index: false, follow: false },
};

export default function AdminResetPasswordPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <ResetPasswordForm />
    </div>
  );
}
