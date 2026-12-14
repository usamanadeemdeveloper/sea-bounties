'use client';

import type { ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export const ADMIN_INPUT_CLASS =
  'h-11 rounded-xl border-sand-200 bg-white text-base text-ocean-950 sm:h-10 sm:text-sm';

export const ADMIN_TEXTAREA_CLASS =
  'rounded-xl border-sand-200 bg-white text-base text-ocean-950 sm:text-sm';

export const ADMIN_PRIMARY_BTN_CLASS = 'h-11 w-full sm:h-10 sm:w-auto';

interface AdminFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  formKey: string;
  action: (formData: FormData) => void;
  hiddenInputs?: ReactNode;
  errorMessage?: string | null;
  submitLabel: string;
  pendingLabel?: string;
  isPending: boolean;
  submitVariant?: 'primary' | 'secondary';
  submitDisabled?: boolean;
  cancelLabel?: string;
  maxWidthClass?: string;
  trigger?: ReactNode;
  children: ReactNode;
}

export function AdminFormDialog({
  open,
  onOpenChange,
  title,
  description,
  formKey,
  action,
  hiddenInputs,
  errorMessage,
  submitLabel,
  pendingLabel = 'Saving...',
  isPending,
  submitVariant = 'primary',
  submitDisabled = false,
  cancelLabel = 'Cancel',
  maxWidthClass = 'sm:max-w-md',
  trigger,
  children,
}: AdminFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger}
      <DialogContent
        className={`flex max-h-[90dvh] flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white p-0 ${maxWidthClass}`}
      >
        <DialogHeader className="shrink-0 px-5 pt-5">
          <DialogTitle className="text-lg font-bold text-ocean-950">{title}</DialogTitle>
          {description && (
            <DialogDescription className="text-xs text-ocean-900/70">
              {description}
            </DialogDescription>
          )}
        </DialogHeader>

        <form
          key={formKey}
          action={action}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {hiddenInputs}

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
            {errorMessage && (
              <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                {errorMessage}
              </p>
            )}
            {children}
          </div>

          <DialogFooter className="m-0! shrink-0 flex-col! justify-end! gap-2! border-t border-sand-200 bg-sand-50/95 p-5! pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:flex-row!">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className={ADMIN_PRIMARY_BTN_CLASS}
            >
              {cancelLabel}
            </Button>
            <Button
              type="submit"
              variant={submitVariant}
              disabled={isPending || submitDisabled}
              className={ADMIN_PRIMARY_BTN_CLASS}
            >
              {isPending ? pendingLabel : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
