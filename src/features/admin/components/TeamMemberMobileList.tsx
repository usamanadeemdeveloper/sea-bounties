'use client';

import type { AdminTeamMember } from '../types/team.types';
import { TeamMemberMobileCard } from './TeamMemberMobileCard';

interface TeamMemberMobileListProps {
  members: AdminTeamMember[];
  currentUserId?: string;
}

export function TeamMemberMobileList({
  members,
  currentUserId,
}: TeamMemberMobileListProps) {
  return (
    <div className="space-y-3 md:hidden">
      {members.map((member) => (
        <TeamMemberMobileCard
          key={member.id}
          member={member}
          currentUserId={currentUserId}
        />
      ))}
    </div>
  );
}
