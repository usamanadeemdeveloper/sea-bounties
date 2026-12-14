'use client';

import { Plus } from 'lucide-react';
import type { DeliveryZone } from '@/features/catalog/types/catalog.types';
import { useZoneManager, ZONE_SORT_OPTIONS } from '../hooks/useZoneManager';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { AdminFilterBar } from './AdminFilterBar';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_PRIMARY_BTN_CLASS,
  AdminFormDialog,
} from './AdminFormDialog';
import { TranslationOverrideFields } from './TranslationOverrideFields';
import { ZoneMobileList } from './ZoneMobileList';
import { ZoneTable } from './ZoneTable';

interface ZoneManagerProps {
  zones: DeliveryZone[];
}

export function ZoneManager({ zones }: ZoneManagerProps) {
  const {
    dialogOpen,
    setDialogOpen,
    editing,
    isEditing,
    search,
    setSearch,
    sortBy,
    setSortBy,
    visibleZones,
    openCreate,
    openEdit,
    state,
    formAction,
    isPending,
  } = useZoneManager(zones);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-ocean-950">
            Karachi Delivery Zones ({visibleZones.length})
          </h2>
          <p className="text-xs text-ocean-900/70">
            Set area delivery fees, free-delivery thresholds, and chilled van windows.
          </p>
        </div>
        <Button type="button" onClick={openCreate} className={ADMIN_PRIMARY_BTN_CLASS}>
          <Plus className="h-4 w-4" />
          Add Zone
        </Button>
      </div>

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search Karachi area or delivery window..."
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={ZONE_SORT_OPTIONS}
      />

      <ZoneMobileList zones={visibleZones} onEdit={openEdit} />
      <ZoneTable zones={visibleZones} onEdit={openEdit} />

      <AdminFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editing ? `Edit ${editing.name}` : 'Add Karachi Delivery Zone'}
        description={
          isEditing
            ? 'Adjust delivery charges and timing for this Karachi area.'
            : 'Add a new Karachi neighborhood for chilled van delivery.'
        }
        formKey={editing?.id ?? 'new-zone'}
        action={formAction}
        hiddenInputs={
          editing ? <input type="hidden" name="zoneId" value={editing.id} /> : null
        }
        errorMessage={state.status === 'error' ? state.message : null}
        submitLabel={isEditing ? 'Save Changes' : 'Add Delivery Zone'}
        isPending={isPending}
      >
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Area / Zone Name</Label>
          <Input
            name="name"
            defaultValue={editing?.name ?? ''}
            required
            placeholder="e.g. Bahria Town Karachi"
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-ocean-900">Delivery Fee (PKR)</Label>
            <Input
              type="number"
              name="feePkr"
              defaultValue={editing?.feePkr ?? 350}
              min={0}
              required
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-ocean-900">
              Free Above (Optional)
            </Label>
            <Input
              type="number"
              name="freeAbovePkr"
              defaultValue={editing?.freeAbovePkr ?? ''}
              placeholder="e.g. 8000"
              min={500}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Estimated Window</Label>
          <Input
            name="estimatedWindow"
            defaultValue={editing?.estimatedWindow ?? '3–4 hrs chilled van'}
            required
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        {editing && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ocean-950">Zone Active</p>
              <p className="text-xs text-ocean-900/65">
                Pause to temporarily disable checkout for this area
              </p>
            </div>
            <Switch className="shrink-0" name="isActive" defaultChecked={editing.isActive ?? true} />
          </div>
        )}

        <TranslationOverrideFields
          fields={[
            { key: 'name', label: 'Zone Name' },
            { key: 'estimatedWindow', label: 'Delivery Window' },
          ]}
          translations={editing?.translations}
        />
      </AdminFormDialog>
    </div>
  );
}
