'use client';

import { useRef } from 'react';
import { Crown, ShieldCheck, UserPlus, UserX } from 'lucide-react';
import type { AdminTeamMember } from '../types/team.types';
import {
  grantAdminByEmailAction,
  toggleAdminRoleAction,
} from '../actions/team.action';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface TeamManagerProps {
  members: AdminTeamMember[];
  currentUserId?: string;
}

function TeamMemberRow({
  member,
  currentUserId,
}: {
  member: AdminTeamMember;
  currentUserId?: string;
}) {
  const { formAction, isPending } = useAdminActionForm(toggleAdminRoleAction);
  const isSelf = Boolean(currentUserId && member.id === currentUserId);
  const canToggle = !member.isOwner && !isSelf;

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-sand-200 bg-white p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-bold text-ocean-950">
            {member.fullName ?? member.email}
          </p>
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
        <p className="truncate text-xs text-ocean-900/70">
          {member.email} · via {member.provider}
        </p>
      </div>

      {canToggle && (
        <form action={formAction} className="shrink-0">
          <input type="hidden" name="userId" value={member.id} />
          <input
            type="hidden"
            name="makeAdmin"
            value={member.isAdmin ? 'false' : 'true'}
          />
          <Button
            type="submit"
            size="sm"
            variant={member.isAdmin ? 'outline' : 'default'}
            disabled={isPending}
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
      )}
    </div>
  );
}

export function TeamManager({ members, currentUserId }: TeamManagerProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const { formAction, isPending } = useAdminActionForm(grantAdminByEmailAction, {
    onSuccess: () => formRef.current?.reset(),
  });

  return (
    <div className="space-y-6">
      <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-bold text-ocean-950">
            <UserPlus className="h-5 w-5 text-ocean-700" />
            Add Harbor Admin
          </CardTitle>
          <CardDescription className="text-xs text-ocean-900/70">
            Grant admin access by email. If they have not signed in yet, they are
            pre-authorized and can sign in immediately with Google.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            ref={formRef}
            action={formAction}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="admin-email" className="text-xs font-semibold text-ocean-950">
                Teammate Email (Google or Email/Password)
              </Label>
              <Input
                id="admin-email"
                name="email"
                type="email"
                required
                placeholder="teammate@gmail.com"
                className="h-10 rounded-xl border-sand-200 bg-white px-3.5 text-sm"
              />
            </div>
            <Button type="submit" disabled={isPending} className="h-10 shrink-0">
              {isPending ? 'Granting...' : 'Grant Admin Access'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-ocean-900/70">
          Supabase Auth Users ({members.length})
        </h2>
        {members.length === 0 ? (
          <p className="rounded-xl border border-sand-200 bg-white p-6 text-center text-sm text-ocean-900/65">
            No users found yet. Sign in with Google or add a teammate above.
          </p>
        ) : (
          <div className="space-y-2.5">
            {members.map((member) => (
              <TeamMemberRow
                key={member.id}
                member={member}
                currentUserId={currentUserId}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
