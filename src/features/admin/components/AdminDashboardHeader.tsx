'use client';

import dynamic from 'next/dynamic';
import { LogOut } from 'lucide-react';
import type { StoreSettings } from '@/features/catalog/types/catalog.types';
import type { CopilotModalPrefill } from '@/features/ai/types/ai.types';
import { logoutAdminAction } from '../actions/auth.action';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const AdminCopilotSheet = dynamic(
  () =>
    import('@/features/ai/components/AdminCopilotSheet').then(
      (m) => m.AdminCopilotSheet,
    ),
  { ssr: false },
);

interface AdminDashboardHeaderProps {
  isDemoMode: boolean;
  adminEmail?: string;
  settings: StoreSettings;
  onOpenPrefilledModal: (prefill: CopilotModalPrefill) => void;
}

export function AdminDashboardHeader({
  isDemoMode,
  adminEmail,
  settings,
  onOpenPrefilledModal,
}: AdminDashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-3.5 border-b border-sand-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-ocean-950 sm:text-3xl">
              Harbor Console
            </h1>
            <Badge variant={isDemoMode ? 'sand' : 'ocean'} className="shrink-0">
              {isDemoMode ? 'Demo' : 'Live'}
            </Badge>
          </div>

          {!isDemoMode && (
            <form action={logoutAdminAction} className="shrink-0 sm:hidden">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="submit"
                      variant="outline"
                      size="icon"
                      aria-label="Sign Out"
                      className="h-10 w-10 rounded-xl"
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                  }
                />
                <TooltipContent>Sign Out</TooltipContent>
              </Tooltip>
            </form>
          )}
        </div>

        <p className="text-xs leading-relaxed text-ocean-900/70 sm:truncate sm:text-sm">
          {isDemoMode
            ? 'Connect Supabase in .env.local for live persistence & auth.'
            : `Signed in as ${adminEmail ?? 'Harbor Admin'}`}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <AdminCopilotSheet
          storeSettings={settings}
          onOpenPrefilledModal={onOpenPrefilledModal}
          triggerClassName="h-11 w-full rounded-xl text-sm sm:h-9 sm:w-auto sm:rounded-lg sm:text-xs"
        />
        {!isDemoMode && (
          <form action={logoutAdminAction} className="hidden sm:block">
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
