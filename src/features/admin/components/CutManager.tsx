'use client';

import { Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CutOption } from '@/features/catalog/types/catalog.types';
import { formatPkr } from '@/lib/formatters/currency';
import { useCreateCutForm } from '../hooks/useCreateCutForm';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { updateCutOptionAction } from '../actions/cut.action';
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

interface CutManagerProps {
  cutOptions: CutOption[];
}

const SORT_OPTIONS = [
  { value: 'fee_asc', label: 'Sort: Fee Low–High' },
  { value: 'fee_desc', label: 'Sort: Fee High–Low' },
  { value: 'name_asc', label: 'Sort: Name A–Z' },
];

export function CutManager({ cutOptions }: CutManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CutOption | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('fee_asc');

  const createForm = useCreateCutForm(() => setDialogOpen(false));
  const editForm = useAdminActionForm(updateCutOptionAction, {
    onSuccess: () => setDialogOpen(false),
  });
  const isEditing = editing !== null;
  const { state, formAction, isPending } = isEditing ? editForm : createForm;

  const visibleCuts = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? cutOptions.filter(
          (c) =>
            c.label.toLowerCase().includes(query) ||
            c.description.toLowerCase().includes(query)
        )
      : cutOptions;

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'fee_desc':
          return b.feePerKgPkr - a.feePerKgPkr;
        case 'name_asc':
          return a.label.localeCompare(b.label);
        case 'fee_asc':
        default:
          return a.feePerKgPkr - b.feePerKgPkr;
      }
    });
  }, [cutOptions, search, sortBy]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (cut: CutOption) => {
    setEditing(cut);
    setDialogOpen(true);
  };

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
        <Button type="button" onClick={openCreate} className="w-full sm:w-auto">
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
        sortOptions={SORT_OPTIONS}
      />

      <div className="space-y-3 md:hidden">
        {visibleCuts.map((cut) => (
          <Card
            key={cut.id}
            className="rounded-2xl border border-sand-200 bg-white shadow-sm"
          >
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ocean-950">{cut.label}</p>
                  <p className="mt-0.5 text-xs text-ocean-900/65">{cut.description}</p>
                </div>
                <Badge variant="ocean">
                  {cut.feePerKgPkr === 0 ? 'Free' : `+${formatPkr(cut.feePerKgPkr)}/kg`}
                </Badge>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openEdit(cut)}
                className="w-full"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Cut Style
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
        <Table containerClassName="max-h-[388px] overflow-y-auto">
          <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
            <TableRow className="border-sand-200 hover:bg-transparent">
              <TableHead className="px-4 text-xs font-bold text-ocean-900">Cut Style</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Description</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Fee / kg</TableHead>
              <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleCuts.map((cut) => (
              <TableRow key={cut.id} className="border-sand-100">
                <TableCell className="px-4 font-semibold text-ocean-950">{cut.label}</TableCell>
                <TableCell className="max-w-sm truncate text-xs text-ocean-900/75">
                  {cut.description}
                </TableCell>
                <TableCell>
                  <Badge variant="ocean">
                    {cut.feePerKgPkr === 0 ? 'Included' : `+${formatPkr(cut.feePerKgPkr)}`}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(cut)}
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
              {isEditing ? `Edit ${editing.label}` : 'Add Cut & Cleaning Style'}
            </DialogTitle>
            <DialogDescription className="text-xs text-ocean-900/70">
              {isEditing
                ? 'Update label, preparation notes, or per-kg cutting fee.'
                : 'Add a new fish preparation option for customers.'}
            </DialogDescription>
          </DialogHeader>

          <form key={editing?.id ?? 'new-cut'} action={formAction} className="space-y-4">
            {isEditing ? (
              <input type="hidden" name="cutId" value={editing.id} />
            ) : (
              <input type="hidden" name="sortOrder" value={cutOptions.length + 1} />
            )}

            {state.status === 'error' && state.message && (
              <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                {state.message}
              </p>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Cut Label</Label>
              <Input
                name="label"
                defaultValue={editing?.label ?? ''}
                required
                placeholder="e.g. Finger Fish Strips"
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Description</Label>
              <Input
                name="description"
                defaultValue={editing?.description ?? ''}
                required
                placeholder="Boneless strips ready for batter & fry"
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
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
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>

            <TranslationOverrideFields
              fields={[
                { key: 'label', label: 'Label' },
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
                {isPending ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Cut Style'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
