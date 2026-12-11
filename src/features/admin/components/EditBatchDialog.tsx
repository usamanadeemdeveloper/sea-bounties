'use client';

import type { CatchBatchItem } from '@/features/catalog/types/catalog.types';
import { useBatchForm } from '../hooks/useBatchForm';
import { formatWeight } from '@/lib/formatters/weight';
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
import { Switch } from '@/components/ui/switch';

interface EditBatchDialogProps {
  batch: CatchBatchItem | null;
  onOpenChange: (open: boolean) => void;
}

export function EditBatchDialog({ batch, onOpenChange }: EditBatchDialogProps) {
  const { state, formAction, isPending } = useBatchForm(() => onOpenChange(false));

  return (
    <Dialog open={batch !== null} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl border border-sand-200 bg-white p-5 sm:max-w-md">
        {batch && (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg font-bold text-ocean-950">
                {batch.species.name}
              </DialogTitle>
              <DialogDescription className="text-xs text-ocean-900/70">
                {batch.harborSource} · Landed {formatWeight(batch.totalGrams)}
              </DialogDescription>
            </DialogHeader>

            <form key={batch.batchId} action={formAction} className="space-y-4">
              <input type="hidden" name="batchId" value={batch.batchId} />

              {state.status === 'error' && state.message && (
                <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                  {state.message}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-ocean-900">Price / kg (PKR)</Label>
                  <Input
                    type="number"
                    name="pricePerKgPkr"
                    defaultValue={batch.pricePerKgPkr}
                    min={300}
                    required
                    className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-ocean-900">
                    Remaining (grams)
                  </Label>
                  <Input
                    type="number"
                    name="remainingGrams"
                    defaultValue={batch.remainingGrams}
                    min={0}
                    required
                    className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-ocean-950">Visible on Storefront</p>
                  <p className="text-[11px] text-ocean-900/65">
                    Pause to hide this batch without losing inventory
                  </p>
                </div>
                <Switch name="isActive" defaultChecked={batch.isActive ?? true} />
              </div>

              <DialogFooter className="-mx-5 -mb-5 mt-2 rounded-b-2xl border-t border-sand-200 bg-sand-50/80 px-5 py-3.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  className="w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
                  {isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
