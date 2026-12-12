'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import type { PushSubscribeEndpoint } from '@/features/notifications/schemas/push.schema';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { HttpError, httpClient } from '@/lib/api/httpClient';
import { useToast } from '@/components/ui/ToastContext';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const emptySubscribe = () => () => {};

function getPushSupportedSnapshot(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY)
  );
}

export function useCatchAlerts(options?: { customerPhone?: string; speciesId?: string }) {
  const customerPhone = options?.customerPhone;
  const speciesId = options?.speciesId;

  const isSupported = useSyncExternalStore(
    emptySubscribe,
    getPushSupportedSnapshot,
    () => false
  );
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (!isSupported) return;
    let cancelled = false;

    navigator.serviceWorker
      .getRegistration('/sw.js')
      .then((reg) => reg?.pushManager.getSubscription())
      .then((sub) => {
        if (!cancelled && sub) setIsSubscribed(true);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isSupported]);

  const enableAlerts = useCallback(async () => {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!publicKey || !isSupported || isPending) return;

    setIsPending(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        showToast('Please allow notifications in your browser to get catch alerts.', 'error');
        return;
      }

      const registration = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey),
      });

      const json = subscription.toJSON();
      await httpClient.post<PushSubscribeEndpoint>(
        API_ENDPOINTS.push.subscribe,
        {
          endpoint: subscription.endpoint,
          keys: {
            p256dh: json.keys?.p256dh ?? '',
            auth: json.keys?.auth ?? '',
          },
          customerPhone,
          speciesId,
        }
      );

      setIsSubscribed(true);
      showToast('Fresh catch & low-stock alerts enabled!', 'success');
    } catch (err) {
      showToast(
        err instanceof HttpError
          ? 'Could not save notification preference.'
          : 'Could not enable push alerts on this device.',
        'error'
      );
    } finally {
      setIsPending(false);
    }
  }, [isPending, isSupported, customerPhone, speciesId, showToast]);

  return {
    isSupported,
    isSubscribed,
    isPending,
    enableAlerts,
  };
}
