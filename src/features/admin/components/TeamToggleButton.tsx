'use client';

import { ShieldCheck, UserX } from 'lucide-react';
import type { AdminTeamMember } from '../types/team.types';
import { toggleAdminRoleAction } from '../actions/team.action';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { Button } from '@/components/ui/Button';

interface TeamToggleButtonProps {
  member: AdminTeamMember;
  currentUserId?: string;
  fullWidth?: boolean;
}

export function TeamToggleButton({
  member,
  currentUserId,
  fullWidth = false,
}: TeamToggleButtonProps) {
  const { formAction, isPending } = useAdminActionForm(toggleAdminRoleAction);
  const isSelf = Boolean(currentUserId && member.id === currentUserId);
  const canToggle = !member.isOwner && !isSelf;

  if (!canToggle) {
    return fullWidth ? null : <span className="text-xs text-ocean-900/50">—</span>;
  }

  return (
    <form action={formAction} className={fullWidth ? 'w-full' : 'inline-block'}>
      <input type="hidden" name="userId" value={member.id} />
      <input type="hidden" name="makeAdmin" value={member.isAdmin ? 'false' : 'true'} />
      <Button
        type="submit"
        size="sm"
        variant={member.isAdmin ? 'outline' : 'default'}
        disabled={isPending}
        className={fullWidth ? 'h-11 w-full' : undefined}
      >
        {member.isAdmin ? (
          <>
            <UserX className="h-3.5 w-3.5" />
            {isPending ? 'Updating...' : 'Revoke Admin'}
          </>
        ) : (
          <>
            <ShieldCheck className="h-3.5 w-3.5" />
            {isPending ? 'Updating...' : 'Make Admin'}
          </>
        )}
      </Button>
    </form>
  );
}
