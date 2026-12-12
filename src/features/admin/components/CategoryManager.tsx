'use client';

import { Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CategoryInfo } from '@/features/catalog/types/catalog.types';
import { useCreateCategoryForm } from '../hooks/useCreateCategoryForm';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { updateCategoryAction } from '../actions/category.action';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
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
import { AdminFilterBar } from './AdminFilterBar';
import { TranslationOverrideFields } from './TranslationOverrideFields';

interface CategoryManagerProps {
  categories: CategoryInfo[];
}

const SORT_OPTIONS = [
  { value: 'name_asc', label: 'Sort: Name A–Z' },
  { value: 'active_first', label: 'Sort: Active First' },
];

export function CategoryManager({ categories }: CategoryManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryInfo | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name_asc');

  const createForm = useCreateCategoryForm(() => setDialogOpen(false));
  const editForm = useAdminActionForm(updateCategoryAction, {
    onSuccess: () => setDialogOpen(false),
  });
  const isEditing = editing !== null;
  const { state, formAction, isPending } = isEditing ? editForm : createForm;

  const visibleCategories = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? categories.filter(
          (c) =>
            c.name.toLowerCase().includes(query) ||
            c.description.toLowerCase().includes(query)
        )
      : categories;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'active_first' && a.isActive !== b.isActive) {
        return a.isActive ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [categories, search, sortBy]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (cat: CategoryInfo) => {
    setEditing(cat);
    setDialogOpen(true);
  };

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
        <Button type="button" onClick={openCreate} className="w-full sm:w-auto">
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
        sortOptions={SORT_OPTIONS}
      />

      <div className="space-y-3 md:hidden">
        {visibleCategories.map((cat) => (
          <Card
            key={cat.id}
            className="rounded-2xl border border-sand-200 bg-white shadow-sm"
          >
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ocean-950">{cat.name}</p>
                  <p className="mt-0.5 text-xs text-ocean-900/65">
                    {cat.description || 'No description'}
                  </p>
                </div>
                <Badge variant={cat.isActive ? 'ocean' : 'coral'}>
                  {cat.isActive ? 'Active' : 'Paused'}
                </Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openEdit(cat)}
                className="w-full"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Category
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
        <Table containerClassName="max-h-[388px] overflow-y-auto">
          <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
            <TableRow className="border-sand-200 hover:bg-transparent">
              <TableHead className="px-4 text-xs font-bold text-ocean-900">Category</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Description</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
              <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleCategories.map((cat) => (
              <TableRow key={cat.id} className="border-sand-100">
                <TableCell className="px-4 font-semibold text-ocean-950">{cat.name}</TableCell>
                <TableCell className="max-w-sm truncate text-xs text-ocean-900/75">
                  {cat.description || '—'}
                </TableCell>
                <TableCell>
                  <Badge variant={cat.isActive ? 'ocean' : 'coral'}>
                    {cat.isActive ? 'Active' : 'Paused'}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(cat)}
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl border border-sand-200 bg-white p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ocean-950">
              {isEditing ? `Edit ${editing.name}` : 'Add Seafood Category'}
            </DialogTitle>
            <DialogDescription className="text-xs text-ocean-900/70">
              {isEditing
                ? 'Update category display name or storefront visibility.'
                : 'Create a new storefront seafood group.'}
            </DialogDescription>
          </DialogHeader>

          <form key={editing?.id ?? 'new-category'} action={formAction} className="space-y-4">
            {isEditing ? (
              <input type="hidden" name="categoryId" value={editing.id} />
            ) : (
              <input type="hidden" name="sortOrder" value={categories.length + 1} />
            )}

            {state.status === 'error' && state.message && (
              <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                {state.message}
              </p>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Category Name</Label>
              <Input
                name="name"
                defaultValue={editing?.name ?? ''}
                required
                placeholder="e.g. Crabs & Lobsters"
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Description</Label>
              <Input
                name="description"
                defaultValue={editing?.description ?? ''}
                placeholder="Short storefront summary"
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>

            {isEditing && (
              <div className="flex items-center justify-between rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-ocean-950">Visible on Storefront</p>
                  <p className="text-[11px] text-ocean-900/65">
                    Pause to hide this category tab
                  </p>
                </div>
                <Switch name="isActive" defaultChecked={editing.isActive} />
              </div>
            )}

            <TranslationOverrideFields
              fields={[
                { key: 'name', label: 'Name' },
                { key: 'description', label: 'Description' },
              ]}
              translations={editing?.translations}
            />

            <DialogFooter className="-mx-5 -mb-5 mt-2 rounded-b-2xl border-t border-sand-200 bg-sand-50/80 px-5 py-3.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
                {isPending ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Category'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
