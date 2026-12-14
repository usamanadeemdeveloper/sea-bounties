'use client';

import type { AdminTeamMember } from '../types/team.types';
import { Card } from '@/components/ui/card';
import { TeamMemberMobileList } from './TeamMemberMobileList';
import { TeamMemberTable } from './TeamMemberTable';

interface TeamMemberListProps {
  members: AdminTeamMember[];
  currentUserId?: string;
}

export function TeamMemberList({ members, currentUserId }: TeamMemberListProps) {
  if (members.length === 0) {
    return (
      <Card className="rounded-2xl border border-sand-200 bg-white p-6 text-center shadow-sm">
        <p className="text-sm text-ocean-900/65">
          No users found yet. Sign in with Google or add a teammate above.
        </p>
      </Card>
    );
  }

  return (
    <>
      <TeamMemberMobileList members={members} currentUserId={currentUserId} />
      <TeamMemberTable members={members} currentUserId={currentUserId} />
    </>
  );
}
