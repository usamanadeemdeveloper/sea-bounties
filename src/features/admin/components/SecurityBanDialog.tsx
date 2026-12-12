'use client';

import { useState } from 'react';
import { banIpAction } from '../actions/security.action';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl border border-sand-200 bg-white p-5 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-ocean-950">
            Block IP Address
          </DialogTitle>
          <DialogDescription className="text-xs text-ocean-900/70">
            Immediately block an abusive IP across checkout, login, and AI endpoints.
          </DialogDescription>
        </DialogHeader>

        <form key={prefillIp || 'manual-ban'} action={banForm.formAction} className="space-y-4">
          {banForm.state.status === 'error' && banForm.state.message && (
            <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
              {banForm.state.message}
            </p>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-ocean-900">IP Address</Label>
            <Input
              name="ipAddress"
              defaultValue={prefillIp}
              required
              placeholder="e.g. 203.0.113.42"
              className="h-10 rounded-xl border-sand-200 bg-white font-mono text-sm"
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
              <SelectTrigger className="h-10 w-full rounded-xl border-sand-200 bg-white text-sm">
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
              className="h-10 rounded-xl border-sand-200 bg-white text-sm"
            />
          </div>

          <DialogFooter className="-mx-5 -mb-5 mt-2 rounded-b-2xl border-t border-sand-200 bg-sand-50/80 px-5 py-3.5">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary" disabled={banForm.isPending}>
              {banForm.isPending ? 'Blocking...' : 'Block IP'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
