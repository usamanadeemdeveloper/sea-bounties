'use client';

import { Bell, BellRing } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useCatchAlerts } from '../hooks/useCatchAlerts';

interface CatchAlertPromptProps {
  customerPhone?: string;
  speciesId?: string;
  label?: string;
}

export function CatchAlertPrompt({
  customerPhone,
  speciesId,
  label = 'Get browser alerts for fresh catch',
}: CatchAlertPromptProps) {
  const { isSupported, isSubscribed, isPending, enableAlerts } = useCatchAlerts({
    customerPhone,
    speciesId,
  });

  if (!isSupported) return null;

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={isPending || isSubscribed}
      onClick={() => void enableAlerts()}
      className="h-auto rounded-xl px-3 py-2 text-xs font-medium text-ocean-700 hover:bg-ocean-50 hover:text-ocean-900"
    >
      {isSubscribed ? (
        <BellRing className="h-3.5 w-3.5 text-ocean-700" />
      ) : (
        <Bell className="h-3.5 w-3.5 text-ocean-600" />
      )}
      <span>
        {isSubscribed ? 'Browser catch alerts active' : isPending ? 'Enabling alerts...' : label}
      </span>
    </Button>
  );
}
