'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from 'lucide-react';

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="light"
      closeButton
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 text-ocean-600" />,
        info: <InfoIcon className="size-4 text-ocean-600" />,
        warning: <TriangleAlertIcon className="size-4 text-coral-500" />,
        error: <OctagonXIcon className="size-4 text-coral-600" />,
        loading: <Loader2Icon className="size-4 animate-spin text-ocean-600" />,
      }}
      style={
        {
          '--normal-bg': '#ffffff',
          '--normal-text': '#041827',
          '--normal-border': '#e8dfc9',
          '--border-radius': '1rem',
        } as React.CSSProperties
      }
      {...props}
    />
  );
}
