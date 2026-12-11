'use client';

import { Plus } from 'lucide-react';
import { useState } from 'react';
import type { SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { useCreateBatchForm } from '../hooks/useCreateBatchForm';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

interface LaunchBatchDialogProps {
  speciesList: SpeciesInfo[];
}

export function LaunchBatchDialog({ speciesList }: LaunchBatchDialogProps) {
  const [open, setOpen] = useState(false);
  const { state, formAction, isPending } = useCreateBatchForm(() => setOpen(false));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="primary" size="md" className="w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Launch Batch
          </Button>
        }
      />
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl border border-sand-200 bg-white p-5 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-ocean-950">
            Launch Morning Batch
          </DialogTitle>
          <DialogDescription className="text-xs text-ocean-900/70">
            Publish today&apos;s fresh harbor landing directly to the Karachi storefront.
          </DialogDescription>
        </DialogHeader>

        <form action={formAction} className="space-y-4">
          {state.status === 'error' && state.message && (
            <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
              {state.message}
            </p>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-ocean-900">Fish Species</Label>
            <Select
              name="speciesId"
              defaultValue={speciesList[0]?.id ?? ''}
              items={speciesList.map((sp) => ({
                value: sp.id,
                label: `${sp.name} (${sp.localName})`,
              }))}
              required
            >
              <SelectTrigger className="h-10 w-full rounded-xl border-sand-200 bg-white text-sm text-ocean-950">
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
              defaultValue="Karachi Fish Harbour (Keamari)"
              required
              className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Price / kg (PKR)</Label>
              <Input
                type="number"
                name="pricePerKgPkr"
                defaultValue={2800}
                min={300}
                required
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Total (grams)</Label>
              <Input
                type="number"
                name="totalGrams"
                defaultValue={25000}
                min={500}
                required
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>
          </div>

          <DialogFooter className="-mx-5 -mb-5 mt-2 rounded-b-2xl border-t border-sand-200 bg-sand-50/80 px-5 py-3.5">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
              {isPending ? 'Launching...' : 'Publish Batch'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
