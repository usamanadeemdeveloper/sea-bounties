'use client';

import { MapPin, Pencil, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DeliveryZone } from '@/features/catalog/types/catalog.types';
import { formatPkr } from '@/lib/formatters/currency';
import { useCreateZoneForm } from '../hooks/useCreateZoneForm';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { updateZoneAction } from '../actions/zone.action';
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

interface ZoneManagerProps {
  zones: DeliveryZone[];
}

const SORT_OPTIONS = [
  { value: 'name_asc', label: 'Sort: Name A–Z' },
  { value: 'fee_asc', label: 'Sort: Fee Low–High' },
  { value: 'active_first', label: 'Sort: Active First' },
];

export function ZoneManager({ zones }: ZoneManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<DeliveryZone | null>(null);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('name_asc');

  const createForm = useCreateZoneForm(() => setDialogOpen(false));
  const editForm = useAdminActionForm(updateZoneAction, {
    onSuccess: () => setDialogOpen(false),
  });
  const isEditing = editing !== null;
  const { state, formAction, isPending } = isEditing ? editForm : createForm;

  const visibleZones = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? zones.filter(
          (z) =>
            z.name.toLowerCase().includes(query) ||
            z.estimatedWindow.toLowerCase().includes(query)
        )
      : zones;

    return [...filtered].sort((a, b) => {
      if (sortBy === 'fee_asc') return a.feePkr - b.feePkr;
      if (sortBy === 'active_first') {
        const aActive = a.isActive !== false;
        const bActive = b.isActive !== false;
        if (aActive !== bActive) return aActive ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });
  }, [zones, search, sortBy]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (zone: DeliveryZone) => {
    setEditing(zone);
    setDialogOpen(true);
  };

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
        <Button type="button" onClick={openCreate} className="w-full sm:w-auto">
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
        sortOptions={SORT_OPTIONS}
      />

      <div className="space-y-3 md:hidden">
        {visibleZones.map((zone) => (
          <Card
            key={zone.id}
            className="rounded-2xl border border-sand-200 bg-white shadow-sm"
          >
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate text-sm font-bold text-ocean-950">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
                    {zone.name}
                  </p>
                  <p className="mt-0.5 text-xs text-ocean-900/65">{zone.estimatedWindow}</p>
                </div>
                <Badge variant={zone.isActive !== false ? 'ocean' : 'coral'}>
                  {zone.isActive !== false ? 'Active' : 'Paused'}
                </Badge>
              </div>

              <div className="flex items-center justify-between text-xs text-ocean-900">
                <span>
                  Fee: <strong>{formatPkr(zone.feePkr)}</strong>
                </span>
                <span className="text-ocean-600">
                  {zone.freeAbovePkr ? `Free above ${formatPkr(zone.freeAbovePkr)}` : 'Standard fee'}
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openEdit(zone)}
                className="w-full"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Zone
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
        <Table containerClassName="max-h-[388px] overflow-y-auto">
          <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
            <TableRow className="border-sand-200 hover:bg-transparent">
              <TableHead className="px-4 text-xs font-bold text-ocean-900">Zone</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Window</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Fee</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Free Above</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
              <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleZones.map((zone) => (
              <TableRow key={zone.id} className="border-sand-100">
                <TableCell className="px-4 font-semibold text-ocean-950">{zone.name}</TableCell>
                <TableCell className="text-xs text-ocean-900/75">{zone.estimatedWindow}</TableCell>
                <TableCell className="font-semibold text-ocean-950">
                  {formatPkr(zone.feePkr)}
                </TableCell>
                <TableCell className="text-xs text-ocean-600">
                  {zone.freeAbovePkr ? formatPkr(zone.freeAbovePkr) : '—'}
                </TableCell>
                <TableCell>
                  <Badge variant={zone.isActive !== false ? 'ocean' : 'coral'}>
                    {zone.isActive !== false ? 'Active' : 'Paused'}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(zone)}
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
              {isEditing ? `Edit ${editing.name}` : 'Add Karachi Delivery Zone'}
            </DialogTitle>
            <DialogDescription className="text-xs text-ocean-900/70">
              {isEditing
                ? 'Adjust delivery charges and timing for this Karachi area.'
                : 'Add a new Karachi neighborhood for chilled van delivery.'}
            </DialogDescription>
          </DialogHeader>

          <form key={editing?.id ?? 'new-zone'} action={formAction} className="space-y-4">
            {isEditing && <input type="hidden" name="zoneId" value={editing.id} />}

            {state.status === 'error' && state.message && (
              <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                {state.message}
              </p>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Area / Zone Name</Label>
              <Input
                name="name"
                defaultValue={editing?.name ?? ''}
                required
                placeholder="e.g. Bahria Town Karachi"
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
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
                  className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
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
                  className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Estimated Window</Label>
              <Input
                name="estimatedWindow"
                defaultValue={editing?.estimatedWindow ?? '3–4 hrs chilled van'}
                required
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>

            {isEditing && (
              <div className="flex items-center justify-between rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-ocean-950">Zone Active</p>
                  <p className="text-[11px] text-ocean-900/65">
                    Pause to temporarily disable checkout for this area
                  </p>
                </div>
                <Switch name="isActive" defaultChecked={editing.isActive ?? true} />
              </div>
            )}

            <TranslationOverrideFields
              fields={[
                { key: 'name', label: 'Zone Name' },
                { key: 'estimatedWindow', label: 'Delivery Window' },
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
                {isPending ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Delivery Zone'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
