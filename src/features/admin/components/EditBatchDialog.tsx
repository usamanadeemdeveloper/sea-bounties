'use client';

import type { CatchBatchItem } from '@/features/catalog/types/catalog.types';
import { useBatchForm } from '../hooks/useBatchForm';
import { formatWeight } from '@/lib/formatters/weight';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ADMIN_INPUT_CLASS, AdminFormDialog } from './AdminFormDialog';

interface EditBatchDialogProps {
  batch: CatchBatchItem | null;
  onOpenChange: (open: boolean) => void;
  prefill?: {
    remainingGrams: number;
    pricePerKgPkr?: number;
  } | null;
}

export function EditBatchDialog({ batch, onOpenChange, prefill }: EditBatchDialogProps) {
  const { state, formAction, isPending } = useBatchForm(() => onOpenChange(false));

  return (
    <AdminFormDialog
      open={batch !== null}
      onOpenChange={onOpenChange}
      title={batch?.species.name ?? ''}
      description={
        batch
          ? `${batch.harborSource} · Landed ${formatWeight(batch.totalGrams)}`
          : undefined
      }
      formKey={batch ? `${batch.batchId}-${prefill?.remainingGrams ?? 'edit'}` : 'empty-batch'}
      action={formAction}
      hiddenInputs={
        batch ? <input type="hidden" name="batchId" value={batch.batchId} /> : null
      }
      errorMessage={state.status === 'error' ? state.message : null}
      submitLabel="Save Changes"
      isPending={isPending}
    >
      {batch && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Price / kg (PKR)</Label>
              <Input
                type="number"
                name="pricePerKgPkr"
                defaultValue={prefill?.pricePerKgPkr ?? batch.pricePerKgPkr}
                min={300}
                required
                className={ADMIN_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">
                Remaining (grams)
              </Label>
              <Input
                type="number"
                name="remainingGrams"
                defaultValue={prefill?.remainingGrams ?? batch.remainingGrams}
                min={0}
                required
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ocean-950">Visible on Storefront</p>
              <p className="text-xs text-ocean-900/65">
                Pause to hide this batch without losing inventory
              </p>
            </div>
            <Switch className="shrink-0" name="isActive" defaultChecked={batch.isActive ?? true} />
          </div>
        </>
      )}
    </AdminFormDialog>
  );
}
