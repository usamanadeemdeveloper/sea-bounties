import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CustomerLoginCard } from '@/features/auth/components/CustomerLoginCard';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { sanitizeNextPath } from '@/features/auth/lib/sanitizeNextPath';

export const metadata: Metadata = {
  title: 'Sign In — Sea Bounties Karachi',
  description: 'Sign in with Google to view your Sea Bounties orders and live delivery status.',
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function CustomerLoginPage({ searchParams }: LoginPageProps) {
  const { next, error } = await searchParams;
  const nextPath = sanitizeNextPath(next);

  if (await getCurrentUser()) {
    redirect(nextPath);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <CustomerLoginCard nextPath={nextPath} oauthError={error === 'oauth_failed'} />
    </div>
  );
}
