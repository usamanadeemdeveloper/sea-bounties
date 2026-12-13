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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface TeamManagerProps {
  members: AdminTeamMember[];
  currentUserId?: string;
}

function TeamRoleBadge({ member, isSelf }: { member: AdminTeamMember; isSelf: boolean }) {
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

function TeamToggleButton({
  member,
  currentUserId,
  fullWidth = false,
}: {
  member: AdminTeamMember;
  currentUserId?: string;
  fullWidth?: boolean;
}) {
  const { formAction, isPending } = useAdminActionForm(toggleAdminRoleAction);
  const isSelf = Boolean(currentUserId && member.id === currentUserId);
  const canToggle = !member.isOwner && !isSelf;

  if (!canToggle) {
    return <span className="text-xs text-ocean-900/50">—</span>;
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
        className={fullWidth ? 'w-full' : undefined}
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

export function TeamManager({ members, currentUserId }: TeamManagerProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const { formAction, isPending } = useAdminActionForm(grantAdminByEmailAction, {
    onSuccess: () => formRef.current?.reset(),
  });

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-bold text-ocean-950">
            <UserPlus className="h-4 w-4 text-ocean-700" />
            Add Harbor Admin
          </CardTitle>
          <CardDescription className="text-xs text-ocean-900/70">
            Grant admin access by email. Pre-authorized teammates can sign in immediately with Google.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            ref={formRef}
            action={formAction}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1">
              <Label htmlFor="admin-email" className="text-xs font-semibold text-ocean-950">
                Teammate Email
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
        <h2 className="text-xs font-bold uppercase tracking-wider text-ocean-900/70">
          Supabase Auth Users ({members.length})
        </h2>
        {members.length === 0 ? (
          <Card className="rounded-2xl border border-sand-200 bg-white p-6 text-center shadow-sm">
            <p className="text-sm text-ocean-900/65">
              No users found yet. Sign in with Google or add a teammate above.
            </p>
          </Card>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {members.map((member) => {
                const isSelf = Boolean(currentUserId && member.id === currentUserId);
                return (
                  <Card
                    key={member.id}
                    className="rounded-2xl border border-sand-200 bg-white shadow-sm"
                  >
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
              })}
            </div>

            <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
              <Table containerClassName="max-h-[290px] overflow-y-auto">
                <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
                  <TableRow className="border-sand-200 hover:bg-transparent">
                    <TableHead className="px-4 text-xs font-bold text-ocean-900">Member</TableHead>
                    <TableHead className="text-xs font-bold text-ocean-900">Role</TableHead>
                    <TableHead className="text-xs font-bold text-ocean-900">Provider</TableHead>
                    <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {members.map((member) => {
                    const isSelf = Boolean(currentUserId && member.id === currentUserId);
                    return (
                      <TableRow key={member.id} className="border-sand-100">
                        <TableCell className="px-4">
                          <div className="font-semibold text-ocean-950">
                            {member.fullName ?? member.email}
                          </div>
                          <div className="text-xs text-ocean-900/65">{member.email}</div>
                        </TableCell>
                        <TableCell>
                          <TeamRoleBadge member={member} isSelf={isSelf} />
                        </TableCell>
                        <TableCell className="text-xs capitalize text-ocean-900/75">
                          {member.provider}
                        </TableCell>
                        <TableCell className="px-4 text-right">
                          <TeamToggleButton member={member} currentUserId={currentUserId} />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
