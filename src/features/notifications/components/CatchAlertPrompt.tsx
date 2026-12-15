'use client';

import { Bell, BellRing } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useCatchAlerts } from '../hooks/useCatchAlerts';

interface CatchAlertPromptProps {
  customerPhone?: string;
  speciesId?: string;
  label?: string;
  card?: boolean;
}

export function CatchAlertPrompt({
  customerPhone,
  speciesId,
  label = 'Get browser alerts for fresh catch',
  card = false,
}: CatchAlertPromptProps) {
  const { isSupported, isSubscribed, isPending, enableAlerts } = useCatchAlerts({
    customerPhone,
    speciesId,
  });

  if (!isSupported) return null;

  const button = (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={isPending || isSubscribed}
      onClick={() => void enableAlerts()}
      className={`h-auto max-w-full whitespace-normal rounded-xl px-3 py-2 text-center text-xs font-medium leading-snug text-ocean-700 hover:bg-ocean-50 hover:text-ocean-900 ${
        card ? 'w-full' : ''
      }`}
    >
      {isSubscribed ? (
        <BellRing className="h-3.5 w-3.5 shrink-0 text-ocean-700" />
      ) : (
        <Bell className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
      )}
      <span className="min-w-0 wrap-break-word">
        {isSubscribed ? 'Browser catch alerts active' : isPending ? 'Enabling alerts...' : label}
      </span>
    </Button>
  );

  if (!card) return button;

  return (
    <div className="flex justify-center overflow-hidden rounded-2xl border border-sand-200 bg-white p-3 shadow-sm">
      {button}
    </div>
  );
}
