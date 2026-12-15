'use client';

import { useRef } from 'react';
import { UserPlus } from 'lucide-react';
import type { AdminTeamMember } from '../types/team.types';
import { grantAdminByEmailAction } from '../actions/team.action';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TeamMemberList } from './TeamMemberList';

interface TeamManagerProps {
  members: AdminTeamMember[];
  currentUserId?: string;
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
            Grant admin access by email, or approve someone who already created an account from the list below. Only the owner can do this.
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
        <TeamMemberList members={members} currentUserId={currentUserId} />
      </div>
    </div>
  );
}
