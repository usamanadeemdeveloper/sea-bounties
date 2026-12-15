import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AdminSignupForm } from '@/features/admin/components/AdminSignupForm';
import { isAdminUser } from '@/features/admin/lib/isAdminUser';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';

export const metadata: Metadata = {
  title: 'Request Admin Access',
  robots: { index: false, follow: false },
};

export default async function AdminSignupPage() {
  const user = await getCurrentUser();
  if (user && isAdminUser(user)) {
    redirect('/admin');
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <AdminSignupForm />
    </div>
  );
}
