'use client';

import { useState } from 'react';
import { banIpAction } from '../actions/security.action';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ADMIN_INPUT_CLASS, AdminFormDialog } from './AdminFormDialog';

interface SecurityBanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefillIp: string;
}

export function SecurityBanDialog({
  open,
  onOpenChange,
  prefillIp,
}: SecurityBanDialogProps) {
  const [durationHours, setDurationHours] = useState('24');
  const banForm = useAdminActionForm(banIpAction, {
    onSuccess: () => onOpenChange(false),
  });

  return (
    <AdminFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Block IP Address"
      description="Immediately block an abusive IP across checkout, login, and AI endpoints."
      formKey={prefillIp || 'manual-ban'}
      action={banForm.formAction}
      errorMessage={banForm.state.status === 'error' ? banForm.state.message : null}
      submitLabel="Block IP"
      pendingLabel="Blocking..."
      submitVariant="secondary"
      isPending={banForm.isPending}
    >
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-ocean-900">IP Address</Label>
        <Input
          name="ipAddress"
          defaultValue={prefillIp}
          required
          placeholder="e.g. 203.0.113.42"
          className={`${ADMIN_INPUT_CLASS} font-mono`}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-ocean-900">Duration</Label>
        <Select
          name="durationHours"
          value={durationHours}
          onValueChange={(v) => v !== null && setDurationHours(v)}
          items={[
            { value: '24', label: '24 Hours' },
            { value: '168', label: '7 Days' },
            { value: '', label: 'Permanent' },
          ]}
        >
          <SelectTrigger className="h-11 w-full rounded-xl border-sand-200 bg-white text-base sm:h-10 sm:text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="24">24 Hours</SelectItem>
            <SelectItem value="168">7 Days</SelectItem>
            <SelectItem value="">Permanent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-ocean-900">Reason</Label>
        <Input
          name="reason"
          required
          placeholder="e.g. Repeated fake COD orders"
          className={ADMIN_INPUT_CLASS}
        />
      </div>
    </AdminFormDialog>
  );
}
