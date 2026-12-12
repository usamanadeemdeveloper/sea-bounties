import type { Metadata } from 'next';
import { AdminLoginForm } from '@/features/admin/components/AdminLoginForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Harbor Admin Sign In',
};

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string; email?: string }>;
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const params = await searchParams;
  let initialError: string | undefined;

  if (params.error === 'not_admin') {
    initialError = params.email
      ? `${params.email} does not have Harbor Admin access. Ask an existing admin to grant access.`
      : 'Your Google account does not have Harbor Admin access.';
  } else if (params.error === 'oauth_failed') {
    initialError = 'Google sign-in could not be completed. Please try again.';
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminLoginForm initialError={initialError} />
    </div>
  );
}
