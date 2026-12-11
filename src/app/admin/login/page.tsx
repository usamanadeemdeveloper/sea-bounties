import type { Metadata } from 'next';
import { AdminLoginForm } from '@/features/admin/components/AdminLoginForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Harbor Admin Sign In',
};

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminLoginForm />
    </div>
  );
}
