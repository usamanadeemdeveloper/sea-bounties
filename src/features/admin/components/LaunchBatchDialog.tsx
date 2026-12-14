'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { useCreateBatchForm } from '../hooks/useCreateBatchForm';
import { Button } from '@/components/ui/Button';
import { DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_PRIMARY_BTN_CLASS,
  AdminFormDialog,
} from './AdminFormDialog';

interface LaunchBatchDialogProps {
  speciesList: SpeciesInfo[];
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
  prefill?: {
    speciesId: string;
    harborSource: string;
    pricePerKgPkr: number;
    totalGrams: number;
  } | null;
}

export function LaunchBatchDialog({
  speciesList,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  hideTrigger = false,
  prefill,
}: LaunchBatchDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled
    ? (controlledOnOpenChange ?? (() => {}))
    : setInternalOpen;

  const { state, formAction, isPending } = useCreateBatchForm(() => setOpen(false));

  return (
    <AdminFormDialog
      open={open}
      onOpenChange={setOpen}
      title="Launch Morning Batch"
      description="Publish today's fresh harbor landing directly to the Karachi storefront."
      formKey={prefill ? `${prefill.speciesId}-${prefill.pricePerKgPkr}` : 'launch-batch'}
      action={formAction}
      errorMessage={state.status === 'error' ? state.message : null}
      submitLabel="Publish Batch"
      pendingLabel="Launching..."
      isPending={isPending}
      trigger={
        !hideTrigger ? (
          <DialogTrigger
            render={
              <Button variant="primary" size="md" className={ADMIN_PRIMARY_BTN_CLASS}>
                <Plus className="h-4 w-4" />
                Launch Batch
              </Button>
            }
          />
        ) : undefined
      }
    >
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-ocean-900">Fish Species</Label>
        <Select
          name="speciesId"
          defaultValue={prefill?.speciesId ?? speciesList[0]?.id ?? ''}
          items={speciesList.map((sp) => ({
            value: sp.id,
            label: `${sp.name} (${sp.localName})`,
          }))}
          required
        >
          <SelectTrigger className="h-11 w-full rounded-xl border-sand-200 bg-white text-base text-ocean-950 sm:h-10 sm:text-sm">
            <SelectValue placeholder="Select fish species" />
          </SelectTrigger>
          <SelectContent>
            {speciesList.map((sp) => (
              <SelectItem key={sp.id} value={sp.id}>
                {sp.name} ({sp.localName})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-ocean-900">Harbor Source</Label>
        <Input
          name="harborSource"
          defaultValue={prefill?.harborSource ?? 'Karachi Fish Harbour (Keamari)'}
          required
          className={ADMIN_INPUT_CLASS}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Price / kg (PKR)</Label>
          <Input
            type="number"
            name="pricePerKgPkr"
            defaultValue={prefill?.pricePerKgPkr ?? 2800}
            min={300}
            required
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Total (grams)</Label>
          <Input
            type="number"
            name="totalGrams"
            defaultValue={prefill?.totalGrams ?? 25000}
            min={500}
            required
            className={ADMIN_INPUT_CLASS}
          />
        </div>
      </div>
    </AdminFormDialog>
  );
}
