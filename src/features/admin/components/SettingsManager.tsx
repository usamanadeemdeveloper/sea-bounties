'use client';

import { Plus } from 'lucide-react';
import type { DeliverySlotOption, StoreSettings } from '@/features/catalog/types/catalog.types';
import { useSettingsManager } from '../hooks/useSettingsManager';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_PRIMARY_BTN_CLASS,
  AdminFormDialog,
} from './AdminFormDialog';
import { DeliverySlotList } from './DeliverySlotList';
import { TranslationOverrideFields } from './TranslationOverrideFields';

interface SettingsManagerProps {
  slots: DeliverySlotOption[];
  settings: StoreSettings;
}

export function SettingsManager({ slots, settings }: SettingsManagerProps) {
  const {
    slotDialogOpen,
    setSlotDialogOpen,
    editingSlot,
    isEditingSlot,
    settingsForm: {
      state: settingsState,
      formAction: settingsAction,
      isPending: isSavingSettings,
    },
    slotForm,
    openCreateSlot,
    openEditSlot,
  } = useSettingsManager();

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
                <Label className="text-xs font-semibold text-ocean-900">
                  Hero Badge Text
                </Label>
                <Input
                  name="heroBadgeText"
                  defaultValue={settings.heroBadgeText}
                  required
                  className={ADMIN_INPUT_CLASS}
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
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ocean-950">
                    Storefront Open for Orders
                  </p>
                  <p className="text-xs text-ocean-900/65">
                    Toggle off to pause checkout during high-tide or off-harbor hours
                  </p>
                </div>
                <Switch
                  className="shrink-0"
                  name="isStoreOpen"
                  defaultChecked={settings.isStoreOpen}
                />
              </div>

              <Button
                type="submit"
                disabled={isSavingSettings}
                className={`${ADMIN_PRIMARY_BTN_CLASS} shrink-0`}
              >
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
          <Button
            type="button"
            onClick={openCreateSlot}
            className={ADMIN_PRIMARY_BTN_CLASS}
          >
            <Plus className="h-4 w-4" />
            Add Time Slot
          </Button>
        </div>

        <DeliverySlotList slots={slots} onEdit={openEditSlot} />
      </div>

      <AdminFormDialog
        open={slotDialogOpen}
        onOpenChange={setSlotDialogOpen}
        title={isEditingSlot ? 'Edit Delivery Slot' : 'Add Delivery Time Slot'}
        description={
          isEditingSlot
            ? 'Update display label or active status for this checkout window.'
            : 'Add a new delivery window for checkout.'
        }
        formKey={editingSlot?.id ?? 'new-slot'}
        action={slotForm.formAction}
        hiddenInputs={
          editingSlot ? (
            <input type="hidden" name="slotId" value={editingSlot.id} />
          ) : (
            <input type="hidden" name="sortOrder" value={slots.length + 1} />
          )
        }
        errorMessage={
          slotForm.state.status === 'error' ? slotForm.state.message : null
        }
        submitLabel={isEditingSlot ? 'Save Changes' : 'Add Delivery Slot'}
        isPending={slotForm.isPending}
      >
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">
            Slot Label
          </Label>
          <Input
            name="label"
            defaultValue={editingSlot?.label ?? ''}
            required
            placeholder="e.g. Afternoon (12:00 PM – 4:00 PM)"
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        {editingSlot && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ocean-950">
                Slot Active
              </p>
              <p className="text-xs text-ocean-900/65">
                Pause to hide this delivery window at checkout
              </p>
            </div>
            <Switch
              className="shrink-0"
              name="isActive"
              defaultChecked={editingSlot.isActive ?? true}
            />
          </div>
        )}

        <TranslationOverrideFields
          fields={[{ key: 'label', label: 'Slot Label' }]}
          translations={editingSlot?.translations}
        />
      </AdminFormDialog>
    </div>
  );
}
