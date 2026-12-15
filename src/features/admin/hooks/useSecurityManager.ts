'use client';

import { useCallback, useMemo, useState } from 'react';
import type { AdminSecurityOverview } from '../types/security.types';
import { reviewPermanentBlockAction, unbanIpAction } from '../actions/security.action';
import { isBanCurrentlyActive } from '../lib/securityFormatters';
import { useAdminActionForm } from './useAdminActionForm';

export function useSecurityManager(security: AdminSecurityOverview) {
  const [now] = useState(() => Date.now());
  const [activeView, setActiveView] = useState<'blocked' | 'strikes'>('blocked');
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [prefillIp, setPrefillIp] = useState('');

  const unbanForm = useAdminActionForm(unbanIpAction);
  const reviewForm = useAdminActionForm(reviewPermanentBlockAction);

  const activeBans = useMemo(
    () => security.blockedIps.filter((entry) => isBanCurrentlyActive(entry, now)),
    [security.blockedIps, now]
  );

  const openBanDialog = useCallback((ip = '') => {
    setPrefillIp(ip);
    setBanDialogOpen(true);
  }, []);

  return {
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
  };
}
