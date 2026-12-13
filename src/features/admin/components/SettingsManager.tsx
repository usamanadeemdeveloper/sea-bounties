'use client';

import { Clock, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { TranslationOverrideFields } from './TranslationOverrideFields';
import type { DeliverySlotOption, StoreSettings } from '@/features/catalog/types/catalog.types';
import { useCreateSlotForm } from '../hooks/useCreateSlotForm';
import { useStoreSettingsForm } from '../hooks/useStoreSettingsForm';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { updateDeliverySlotAction } from '../actions/settings.action';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface SettingsManagerProps {
  slots: DeliverySlotOption[];
  settings: StoreSettings;
}

export function SettingsManager({ slots, settings }: SettingsManagerProps) {
  const [slotDialogOpen, setSlotDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<DeliverySlotOption | null>(null);

  const {
    state: settingsState,
    formAction: settingsAction,
    isPending: isSavingSettings,
  } = useStoreSettingsForm();

  const createSlotForm = useCreateSlotForm(() => setSlotDialogOpen(false));
  const editSlotForm = useAdminActionForm(updateDeliverySlotAction, {
    onSuccess: () => setSlotDialogOpen(false),
  });
  const isEditingSlot = editingSlot !== null;
  const slotForm = isEditingSlot ? editSlotForm : createSlotForm;

  const openCreateSlot = () => {
    setEditingSlot(null);
    setSlotDialogOpen(true);
  };

  const openEditSlot = (slot: DeliverySlotOption) => {
    setEditingSlot(slot);
    setSlotDialogOpen(true);
  };

  return (
    <div className="space-y-5">
      <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold text-ocean-950">
            Harbor Banner &amp; Store Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form action={settingsAction} className="space-y-3">
            {settingsState.status === 'error' && settingsState.message && (
              <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                {settingsState.message}
              </p>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs font-semibold text-ocean-900">Hero Badge Text</Label>
                <Input
                  name="heroBadgeText"
                  defaultValue={settings.heroBadgeText}
                  required
                  className="h-9 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold text-ocean-900">
                  Harbor Notice Banner (Optional)
                </Label>
                <Input
                  name="harborNotice"
                  defaultValue={settings.harborNotice ?? ''}
                  placeholder="Leave empty for normal operations"
                  className="h-9 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-ocean-950">
                    Storefront Open for Orders
                  </p>
                  <p className="text-[11px] text-ocean-900/65">
                    Toggle off to pause checkout during high-tide or off-harbor hours
                  </p>
                </div>
                <Switch name="isStoreOpen" defaultChecked={settings.isStoreOpen} />
              </div>

              <Button type="submit" disabled={isSavingSettings} className="w-full shrink-0 sm:w-auto">
                {isSavingSettings ? 'Saving...' : 'Save Harbor Settings'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-ocean-950">
              Delivery Time Slots ({slots.length})
            </h2>
            <p className="text-xs text-ocean-900/70">
              Manage checkout delivery windows for Karachi customers.
            </p>
          </div>
          <Button type="button" onClick={openCreateSlot} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Add Time Slot
          </Button>
        </div>

        <div className="space-y-3 md:hidden">
          {slots.map((slot) => (
            <Card
              key={slot.id}
              className="rounded-2xl border border-sand-200 bg-white shadow-sm"
            >
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-bold text-ocean-950">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
                      {slot.label}
                    </p>
                  </div>
                  <Badge variant={slot.isActive !== false ? 'ocean' : 'coral'}>
                    {slot.isActive !== false ? 'Active' : 'Paused'}
                  </Badge>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEditSlot(slot)}
                  className="w-full"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Slot
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
          <Table containerClassName="max-h-[225px] overflow-y-auto">
            <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
              <TableRow className="border-sand-200 hover:bg-transparent">
                <TableHead className="px-4 text-xs font-bold text-ocean-900">Time Slot</TableHead>
                <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
                <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slots.map((slot) => (
                <TableRow key={slot.id} className="border-sand-100">
                  <TableCell className="px-4 font-semibold text-ocean-950">
                    {slot.label}
                  </TableCell>
                  <TableCell>
                    <Badge variant={slot.isActive !== false ? 'ocean' : 'coral'}>
                      {slot.isActive !== false ? 'Active' : 'Paused'}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 text-right">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditSlot(slot)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>

      <Dialog open={slotDialogOpen} onOpenChange={setSlotDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl border border-sand-200 bg-white p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ocean-950">
              {isEditingSlot ? 'Edit Delivery Slot' : 'Add Delivery Time Slot'}
            </DialogTitle>
            <DialogDescription className="text-xs text-ocean-900/70">
              {isEditingSlot
                ? 'Update display label or active status for this checkout window.'
                : 'Add a new delivery window for checkout.'}
            </DialogDescription>
          </DialogHeader>

          <form
            key={editingSlot?.id ?? 'new-slot'}
            action={slotForm.formAction}
            className="space-y-4"
          >
            {isEditingSlot ? (
              <input type="hidden" name="slotId" value={editingSlot.id} />
            ) : (
              <input type="hidden" name="sortOrder" value={slots.length + 1} />
            )}

            {slotForm.state.status === 'error' && slotForm.state.message && (
              <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                {slotForm.state.message}
              </p>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Slot Label</Label>
              <Input
                name="label"
                defaultValue={editingSlot?.label ?? ''}
                required
                placeholder="e.g. Afternoon (12:00 PM – 4:00 PM)"
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>

            {isEditingSlot && (
              <div className="flex items-center justify-between rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-ocean-950">Slot Active</p>
                  <p className="text-[11px] text-ocean-900/65">
                    Pause to hide this delivery window at checkout
                  </p>
                </div>
                <Switch name="isActive" defaultChecked={editingSlot.isActive ?? true} />
              </div>
            )}

            <TranslationOverrideFields
              fields={[{ key: 'label', label: 'Slot Label' }]}
              translations={editingSlot?.translations}
            />

            <DialogFooter className="-mx-5 -mb-5 mt-2 rounded-b-2xl border-t border-sand-200 bg-sand-50/80 px-5 py-3.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSlotDialogOpen(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={slotForm.isPending} className="w-full sm:w-auto">
                {slotForm.isPending
                  ? 'Saving...'
                  : isEditingSlot
                    ? 'Save Changes'
                    : 'Add Delivery Slot'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
