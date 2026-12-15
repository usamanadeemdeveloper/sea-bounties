'use client';

import { useEffect } from 'react';
import { useToast } from '@/components/ui/ToastContext';

/** Shows a warning toast whenever any API call is rate limited or blocked (HTTP 429). */
export function SecurityNoticeListener() {
  const { showToast } = useToast();

  useEffect(() => {
    let lastMessage = '';
    let lastAt = 0;

    const onNotice = (event: Event) => {
      const message = (event as CustomEvent<{ message?: string }>).detail?.message;
      if (!message) return;
      const now = Date.now();
      if (message === lastMessage && now - lastAt < 4000) return;
      lastMessage = message;
      lastAt = now;
      showToast(message, 'warning');
    };

    window.addEventListener('security:notice', onNotice);
    return () => window.removeEventListener('security:notice', onNotice);
  }, [showToast]);

  return null;
}
