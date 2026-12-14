import { redirect } from 'next/navigation';
import { getCurrentUser } from './getCurrentUser';

export async function requireCustomer(nextPath: string) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return user;
}
