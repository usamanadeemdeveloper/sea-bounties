'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const showToast = useCallback((message: string, variant: ToastVariant = 'info') => {
    if (variant === 'success') {
      toast.success(message);
      return;
    }
    if (variant === 'error') {
      toast.error(message);
      return;
    }
    if (variant === 'warning') {
      toast.warning(message);
      return;
    }
    toast(message);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider.');
  }
  return ctx;
}
