import type { AdminTeamMember } from '../types/team.types';
import { Card, CardContent } from '@/components/ui/card';
import { TeamRoleBadge } from './TeamRoleBadge';
import { TeamToggleButton } from './TeamToggleButton';

interface TeamMemberMobileCardProps {
  member: AdminTeamMember;
  currentUserId?: string;
}

export function TeamMemberMobileCard({
  member,
  currentUserId,
}: TeamMemberMobileCardProps) {
  const isSelf = Boolean(currentUserId && member.id === currentUserId);

  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-3 p-4">
        <div className="space-y-1">
          <p className="truncate text-sm font-bold text-ocean-950">
            {member.fullName ?? member.email}
          </p>
          <p className="truncate text-xs text-ocean-900/70">
            {member.email} · via {member.provider}
          </p>
          <TeamRoleBadge member={member} isSelf={isSelf} />
        </div>
        <TeamToggleButton
          member={member}
          currentUserId={currentUserId}
          fullWidth
        />
      </CardContent>
    </Card>
  );
}
