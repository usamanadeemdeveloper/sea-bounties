import 'server-only';
import { isDefaultOwnerEmail, listAdminAuthUsers } from '@/lib/supabase/query';
import { PHONE_SYNTHETIC_EMAIL_DOMAIN } from '@/features/auth/lib/phoneAuth';
import type { AdminTeamMember } from '../types/team.types';

export async function getAdminTeamMembers(): Promise<AdminTeamMember[]> {
  const { configured, users } = await listAdminAuthUsers({ page: 1, perPage: 200 });
  if (!configured) {
    return [
      {
        id: 'demo-owner',
        email: process.env.ADMIN_OWNER_EMAIL ?? 'abc@example.com',
        fullName: 'Usama Nadeem (Demo)',
        provider: 'google',
        isAdmin: true,
        isOwner: true,
        lastSignInAt: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      },
    ];
  }

  const members: AdminTeamMember[] = users
    .filter((u) => Boolean(u.email) && !u.email?.endsWith(`@${PHONE_SYNTHETIC_EMAIL_DOMAIN}`))
    .map((u) => {
      const email = u.email ?? '';
      const isOwner = isDefaultOwnerEmail(email);
      const isAdmin = isOwner || u.app_metadata?.role === 'admin';
      const userMeta = (u.user_metadata ?? {}) as Record<string, unknown>;
      const fullName =
        typeof userMeta.full_name === 'string'
          ? userMeta.full_name
          : typeof userMeta.name === 'string'
            ? userMeta.name
            : null;
      const provider =
        typeof u.app_metadata?.provider === 'string' ? u.app_metadata.provider : 'email';

      return {
        id: u.id,
        email,
        fullName,
        provider,
        isAdmin,
        isOwner,
        lastSignInAt: u.last_sign_in_at ?? null,
        createdAt: u.created_at,
      };
    });

  return members.sort((a, b) => {
    if (a.isOwner !== b.isOwner) return a.isOwner ? -1 : 1;
    if (a.isAdmin !== b.isAdmin) return a.isAdmin ? -1 : 1;
    return a.email.localeCompare(b.email);
  });
}
