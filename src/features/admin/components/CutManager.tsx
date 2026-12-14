'use client';

import { Plus } from 'lucide-react';
import type { CutOption } from '@/features/catalog/types/catalog.types';
import { CUT_SORT_OPTIONS, useCutManager } from '../hooks/useCutManager';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AdminFilterBar } from './AdminFilterBar';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_PRIMARY_BTN_CLASS,
  AdminFormDialog,
} from './AdminFormDialog';
import { CutMobileList } from './CutMobileList';
import { CutTable } from './CutTable';
import { TranslationOverrideFields } from './TranslationOverrideFields';

interface CutManagerProps {
  cutOptions: CutOption[];
}

export function CutManager({ cutOptions }: CutManagerProps) {
  const {
    dialogOpen,
    setDialogOpen,
    editing,
    isEditing,
    search,
    setSearch,
    sortBy,
    setSortBy,
    visibleCuts,
    openCreate,
    openEdit,
    state,
    formAction,
    isPending,
  } = useCutManager(cutOptions);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-ocean-950">
            Cut &amp; Cleaning Styles ({visibleCuts.length})
          </h2>
          <p className="text-xs text-ocean-900/70">
            Configure preparation styles and per-kg cutting fees.
          </p>
        </div>
        <Button type="button" onClick={openCreate} className={ADMIN_PRIMARY_BTN_CLASS}>
          <Plus className="h-4 w-4" />
          Add Cut Style
        </Button>
      </div>

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search cut styles..."
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={CUT_SORT_OPTIONS}
      />

      <CutMobileList cutOptions={visibleCuts} onEdit={openEdit} />
      <CutTable cutOptions={visibleCuts} onEdit={openEdit} />

      <AdminFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editing ? `Edit ${editing.label}` : 'Add Cut & Cleaning Style'}
        description={
          isEditing
            ? 'Update label, preparation notes, or per-kg cutting fee.'
            : 'Add a new fish preparation option for customers.'
        }
        formKey={editing?.id ?? 'new-cut'}
        action={formAction}
        hiddenInputs={
          editing ? (
            <input type="hidden" name="cutId" value={editing.id} />
          ) : (
            <input type="hidden" name="sortOrder" value={cutOptions.length + 1} />
          )
        }
        errorMessage={state.status === 'error' ? state.message : null}
        submitLabel={isEditing ? 'Save Changes' : 'Add Cut Style'}
        isPending={isPending}
      >
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Cut Label</Label>
          <Input
            name="label"
            defaultValue={editing?.label ?? ''}
            required
            placeholder="e.g. Finger Fish Strips"
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Description</Label>
          <Input
            name="description"
            defaultValue={editing?.description ?? ''}
            required
            placeholder="Boneless strips ready for batter & fry"
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Fee / kg (PKR)</Label>
          <Input
            type="number"
            name="feePerKgPkr"
            defaultValue={editing?.feePerKgPkr ?? 200}
            min={0}
            required
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <TranslationOverrideFields
          fields={[
            { key: 'label', label: 'Label' },
            { key: 'description', label: 'Description' },
          ]}
          translations={editing?.translations}
        />
      </AdminFormDialog>
    </div>
  );
}
