'use client';

import type { AdminTeamMember } from '../types/team.types';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { TeamRoleBadge } from './TeamRoleBadge';
import { TeamToggleButton } from './TeamToggleButton';

interface TeamMemberTableProps {
  members: AdminTeamMember[];
  currentUserId?: string;
}

export function TeamMemberTable({ members, currentUserId }: TeamMemberTableProps) {
  return (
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
  );
}
