import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminLoginForm } from '@/features/admin/components/AdminLoginForm';
import { getAdminLoginError } from '@/features/admin/lib/getAdminLoginError';
import { isAdminUser } from '@/features/admin/lib/isAdminUser';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getCustomerDisplayIdentity } from '@/features/auth/lib/phoneAuth';

export const metadata: Metadata = {
  title: 'Harbor Admin Sign In',
  robots: { index: false, follow: false },
};

interface AdminLoginPageProps {
  searchParams: Promise<{ error?: string; email?: string }>;
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);

  if (user && isAdminUser(user)) {
    redirect('/admin');
  }

  const initialError = getAdminLoginError({
    error: params.error,
    email: params.email,
    signedInCustomerLabel: user ? getCustomerDisplayIdentity(user).label : undefined,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminLoginForm initialError={initialError} />
    </div>
  );
}
