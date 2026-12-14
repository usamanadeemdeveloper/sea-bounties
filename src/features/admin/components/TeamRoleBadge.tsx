import { Crown, ShieldCheck } from 'lucide-react';
import type { AdminTeamMember } from '../types/team.types';
import { Badge } from '@/components/ui/Badge';

interface TeamRoleBadgeProps {
  member: AdminTeamMember;
  isSelf: boolean;
}

export function TeamRoleBadge({ member, isSelf }: TeamRoleBadgeProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {member.isOwner ? (
        <Badge variant="ocean" className="gap-1">
          <Crown className="h-3 w-3" />
          Default Owner
        </Badge>
      ) : member.isAdmin ? (
        <Badge variant="ocean" className="gap-1">
          <ShieldCheck className="h-3 w-3" />
          Harbor Admin
        </Badge>
      ) : (
        <Badge variant="sand">Standard User</Badge>
      )}
      {isSelf && <Badge variant="sand">You</Badge>}
    </div>
  );
}
