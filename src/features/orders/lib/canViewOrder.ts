import type { User } from '@supabase/supabase-js';
import { isAdminUser } from '@/features/admin/lib/isAdminUser';

export function canViewOrder(user: User, order: { userId: string | null }): boolean {
  return isAdminUser(user) || order.userId === user.id;
}
