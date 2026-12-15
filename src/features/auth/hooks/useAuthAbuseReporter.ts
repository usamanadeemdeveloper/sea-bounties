'use client';

import { useCallback } from 'react';
import { useToast } from '@/components/ui/ToastContext';
import { reportAuthAbuseAction } from '../actions/reportAuthAbuse.action';

interface AuthErrorLike {
  code?: string;
  message?: string;
  status?: number;
}

/** Reports CAPTCHA failures and Supabase rate-limit rejections to the escalation ladder. */
export function useAuthAbuseReporter() {
  const { showToast } = useToast();

  return useCallback(
    (error: AuthErrorLike | null | undefined, isCaptchaFailure: boolean) => {
      if (!error) return;
      if (!isCaptchaFailure && error.status !== 429) return;

      void reportAuthAbuseAction()
        .then(({ message }) => {
          if (message) showToast(message, 'warning');
        })
        .catch(() => {});
    },
    [showToast]
  );
}
