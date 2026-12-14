'use client';

import { Plus } from 'lucide-react';
import type { CategoryInfo } from '@/features/catalog/types/catalog.types';
import { CATEGORY_SORT_OPTIONS, useCategoryManager } from '../hooks/useCategoryManager';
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
import { CategoryMobileList } from './CategoryMobileList';
import { CategoryTable } from './CategoryTable';
import { TranslationOverrideFields } from './TranslationOverrideFields';

interface CategoryManagerProps {
  categories: CategoryInfo[];
}

export function CategoryManager({ categories }: CategoryManagerProps) {
  const {
    dialogOpen,
    setDialogOpen,
    editing,
    isEditing,
    search,
    setSearch,
    sortBy,
    setSortBy,
    visibleCategories,
    openCreate,
    openEdit,
    state,
    formAction,
    isPending,
  } = useCategoryManager(categories);

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-ocean-950">
            Categories ({visibleCategories.length})
          </h2>
          <p className="text-xs text-ocean-900/70">
            Organize storefront filter tabs like Sea Fish, Prawns &amp; Crabs.
          </p>
        </div>
        <Button type="button" onClick={openCreate} className={ADMIN_PRIMARY_BTN_CLASS}>
          <Plus className="h-4 w-4" />
          Add Category
        </Button>
      </div>

      <AdminFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search categories..."
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={CATEGORY_SORT_OPTIONS}
      />

      <CategoryMobileList categories={visibleCategories} onEdit={openEdit} />
      <CategoryTable categories={visibleCategories} onEdit={openEdit} />

      <AdminFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={editing ? `Edit ${editing.name}` : 'Add Seafood Category'}
        description={
          isEditing
            ? 'Update category display name or storefront visibility.'
            : 'Create a new storefront seafood group.'
        }
        formKey={editing?.id ?? 'new-category'}
        action={formAction}
        hiddenInputs={
          editing ? (
            <input type="hidden" name="categoryId" value={editing.id} />
          ) : (
            <input type="hidden" name="sortOrder" value={categories.length + 1} />
          )
        }
        errorMessage={state.status === 'error' ? state.message : null}
        submitLabel={isEditing ? 'Save Changes' : 'Create Category'}
        isPending={isPending}
      >
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Category Name</Label>
          <Input
            name="name"
            defaultValue={editing?.name ?? ''}
            required
            placeholder="e.g. Crabs & Lobsters"
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Description</Label>
          <Input
            name="description"
            defaultValue={editing?.description ?? ''}
            placeholder="Short storefront summary"
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        {editing && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ocean-950">Visible on Storefront</p>
              <p className="text-xs text-ocean-900/65">
                Pause to hide this category tab
              </p>
            </div>
            <Switch className="shrink-0" name="isActive" defaultChecked={editing.isActive} />
          </div>
        )}

        <TranslationOverrideFields
          fields={[
            { key: 'name', label: 'Name' },
            { key: 'description', label: 'Description' },
          ]}
          translations={editing?.translations}
        />
      </AdminFormDialog>
    </div>
  );
}
