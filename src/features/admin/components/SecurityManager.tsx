'use client';

import { Ban, ShieldAlert } from 'lucide-react';
import type { AdminSecurityOverview } from '../types/security.types';
import { useSecurityManager } from '../hooks/useSecurityManager';
import { Button } from '@/components/ui/Button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SecurityBanDialog } from './SecurityBanDialog';
import { SecurityBlockedList } from './SecurityBlockedList';
import { SecurityStrikesList } from './SecurityStrikesList';

interface SecurityManagerProps {
  security: AdminSecurityOverview;
}

export function SecurityManager({ security }: SecurityManagerProps) {
  const {
    now,
    activeView,
    setActiveView,
    banDialogOpen,
    setBanDialogOpen,
    prefillIp,
    unbanForm,
    reviewForm,
    activeBans,
    openBanDialog,
  } = useSecurityManager(security);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-ocean-950">
            IP &amp; Bot Security ({activeBans.length} active bans)
          </h2>
          <p className="text-xs text-ocean-900/70">
            Repeat offenders get a warning, a final warning, then timed blocks of 15 minutes, 24 hours and 7 days. A permanent block only happens when you approve it below. Unblock any IP anytime.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => openBanDialog('')}
          className="w-full sm:w-auto"
        >
          <Ban className="h-4 w-4 text-coral-600" />
          Block IP Manually
        </Button>
      </div>

      <Tabs
        value={activeView}
        onValueChange={(value) => setActiveView(value as 'blocked' | 'strikes')}
        className="space-y-4"
      >
        <TabsList className="h-auto rounded-xl border border-sand-200 bg-sand-50 p-1">
          <TabsTrigger
            value="blocked"
            className="gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-ocean-900/70 data-active:bg-white data-active:text-ocean-950"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-coral-600" />
            Blocked IPs ({security.blockedIps.length})
          </TabsTrigger>
          <TabsTrigger
            value="strikes"
            className="rounded-lg px-3 py-1.5 text-xs font-semibold text-ocean-900/70 data-active:bg-white data-active:text-ocean-950"
          >
            Rate-Limit Strikes ({security.flaggedIps.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="blocked">
          <SecurityBlockedList
            blockedIps={security.blockedIps}
            now={now}
            unbanAction={unbanForm.formAction}
            isUnbanPending={unbanForm.isPending}
            reviewAction={reviewForm.formAction}
            isReviewPending={reviewForm.isPending}
          />
        </TabsContent>
        <TabsContent value="strikes">
          <SecurityStrikesList
            flaggedIps={security.flaggedIps}
            onBanIp={openBanDialog}
          />
        </TabsContent>
      </Tabs>

      <SecurityBanDialog
        open={banDialogOpen}
        onOpenChange={setBanDialogOpen}
        prefillIp={prefillIp}
      />
    </div>
  );
}
