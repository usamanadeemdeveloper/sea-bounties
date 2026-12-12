'use client';

import { CreditCard, Pencil, Plus, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { TranslationOverrideFields } from './TranslationOverrideFields';
import type { PaymentMethodOption } from '@/features/catalog/types/catalog.types';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import {
  createPaymentMethodAction,
  updatePaymentMethodAction,
} from '../actions/paymentMethod.action';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function PaymentMethodManager({
  paymentMethods,
}: {
  paymentMethods: PaymentMethodOption[];
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PaymentMethodOption | null>(null);
  const [requiresProof, setRequiresProof] = useState(true);

  const createForm = useAdminActionForm(createPaymentMethodAction, {
    onSuccess: () => setDialogOpen(false),
  });
  const editForm = useAdminActionForm(updatePaymentMethodAction, {
    onSuccess: () => setDialogOpen(false),
  });

  const isEditing = editing !== null;
  const isCod = editing?.slug === 'cod';
  const effectiveRequiresProof = isCod ? false : requiresProof;
  const activeForm = isEditing ? editForm : createForm;

  const openCreate = () => {
    setEditing(null);
    setRequiresProof(true);
    setDialogOpen(true);
  };

  const openEdit = (pm: PaymentMethodOption) => {
    setEditing(pm);
    setRequiresProof(pm.requiresProof);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-ocean-950">
            Payment Methods ({paymentMethods.length})
          </h2>
          <p className="text-xs text-ocean-900/70">
            Add or customize checkout payment options (COD, JazzCash, Easypaisa, SadaPay, Bank IBFT / Raast) and account details for automated screenshot verification.
          </p>
        </div>
        <Button type="button" onClick={openCreate} className="w-full sm:w-auto">
          <Plus className="h-4 w-4" />
          Add Payment Method
        </Button>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {paymentMethods.map((pm) => (
          <Card
            key={pm.id}
            className="rounded-2xl border border-sand-200 bg-white shadow-sm"
          >
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 truncate text-sm font-bold text-ocean-950">
                    <CreditCard className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
                    {pm.label}
                  </p>
                  {pm.accountNumber && (
                    <p className="mt-0.5 truncate text-xs text-ocean-900/70">
                      {pm.accountTitle ? `${pm.accountTitle} · ` : ''}
                      {pm.accountNumber}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant={pm.requiresProof ? 'ocean' : 'sand'}>
                    {pm.requiresProof ? 'AI Proof' : 'COD / No Proof'}
                  </Badge>
                  <Badge variant={pm.isActive !== false ? 'ocean' : 'coral'}>
                    {pm.isActive !== false ? 'Active' : 'Paused'}
                  </Badge>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => openEdit(pm)}
                className="w-full"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Payment Method
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Desktop Table */}
      <Card className="hidden overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-sm md:block">
        <Table containerClassName="max-h-[388px] overflow-y-auto">
          <TableHeader className="sticky top-0 z-10 bg-sand-50 [&_th]:border-b [&_th]:border-sand-200 [&_th]:bg-sand-50">
            <TableRow className="border-sand-200 hover:bg-transparent">
              <TableHead className="px-4 text-xs font-bold text-ocean-900">Method</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Account / IBAN</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Verification</TableHead>
              <TableHead className="text-xs font-bold text-ocean-900">Status</TableHead>
              <TableHead className="px-4 text-right text-xs font-bold text-ocean-900">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paymentMethods.map((pm) => (
              <TableRow key={pm.id} className="border-sand-100">
                <TableCell className="px-4">
                  <div className="font-semibold text-ocean-950">{pm.label}</div>
                  {pm.description && (
                    <div className="text-xs text-ocean-900/65">{pm.description}</div>
                  )}
                </TableCell>
                <TableCell className="text-xs text-ocean-900">
                  {pm.accountNumber ? (
                    <div>
                      {pm.accountTitle && (
                        <div className="font-semibold text-ocean-950">{pm.accountTitle}</div>
                      )}
                      <div className="font-mono text-ocean-900/75">{pm.accountNumber}</div>
                    </div>
                  ) : (
                    <span className="text-ocean-900/50">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={pm.requiresProof ? 'ocean' : 'sand'}>
                    {pm.requiresProof ? 'AI Receipt Check' : 'Pay on Delivery'}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={pm.isActive !== false ? 'ocean' : 'coral'}>
                    {pm.isActive !== false ? 'Active' : 'Paused'}
                  </Badge>
                </TableCell>
                <TableCell className="px-4 text-right">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(pm)}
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
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl border border-sand-200 bg-white p-5 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-ocean-950">
              {isEditing ? 'Edit Payment Method' : 'Add Payment Method'}
            </DialogTitle>
            <DialogDescription className="text-xs text-ocean-900/70">
              Customers will see active options at checkout. Methods with receipt proof enabled automatically show account details &amp; AI screenshot verification on order confirmation.
            </DialogDescription>
          </DialogHeader>

          <form
            key={editing?.id ?? 'new-payment-method'}
            action={activeForm.formAction}
            className="space-y-4"
          >
            {isEditing ? (
              <input type="hidden" name="methodId" value={editing.id} />
            ) : (
              <input type="hidden" name="sortOrder" value={paymentMethods.length + 1} />
            )}

            {activeForm.state.status === 'error' && activeForm.state.message && (
              <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
                {activeForm.state.message}
              </p>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">Method Name</Label>
              <Input
                name="label"
                defaultValue={editing?.label ?? ''}
                required
                placeholder="e.g. SadaPay / Raast, Meezan Bank IBFT, JazzCash"
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ocean-900">
                Checkout Subtitle (Optional)
              </Label>
              <Input
                name="description"
                defaultValue={editing?.description ?? ''}
                placeholder="e.g. Instant IBFT or Raast transfer before dispatch"
                className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
              <div className="pr-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ocean-950">
                  <ShieldCheck className="h-3.5 w-3.5 text-ocean-600" />
                  Require Payment Screenshot &amp; AI Check
                </p>
                <p className="text-[11px] text-ocean-900/65">
                  {isCod
                    ? 'Cash on Delivery always skips screenshot verification.'
                    : 'Turn off for Cash on Delivery; turn on for wallets & bank transfers'}
                </p>
              </div>
              <Switch
                name="requiresProof"
                checked={effectiveRequiresProof}
                disabled={isCod}
                onCheckedChange={(checked) => {
                  if (!isCod) setRequiresProof(checked);
                }}
              />
            </div>

            {effectiveRequiresProof && (
              <div className="space-y-3 rounded-xl border border-sand-200 bg-sand-50/40 p-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-ocean-900">
                      Account / Wallet Title
                    </Label>
                    <Input
                      name="accountTitle"
                      defaultValue={editing?.accountTitle ?? ''}
                      placeholder="e.g. Sea Bounties Karachi"
                      className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-ocean-900">
                      Account # / IBAN / Mobile
                    </Label>
                    <Input
                      name="accountNumber"
                      defaultValue={editing?.accountNumber ?? ''}
                      placeholder="e.g. 0300-1234567 or PK36MEZN..."
                      className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-ocean-900">
                    Customer Payment Instructions (Optional)
                  </Label>
                  <Textarea
                    name="instructions"
                    rows={2}
                    defaultValue={editing?.instructions ?? ''}
                    placeholder="e.g. Transfer the exact PKR amount and upload your screenshot below."
                    className="rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
                  />
                </div>
              </div>
            )}

            {isEditing && (
              <div className="flex items-center justify-between rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
                <div>
                  <p className="text-xs font-semibold text-ocean-950">Method Active</p>
                  <p className="text-[11px] text-ocean-900/65">
                    Pause to hide this payment option at checkout
                  </p>
                </div>
                <Switch name="isActive" defaultChecked={editing.isActive ?? true} />
              </div>
            )}

            <TranslationOverrideFields
              fields={[
                { key: 'label', label: 'Method Name' },
                { key: 'description', label: 'Subtitle' },
                { key: 'instructions', label: 'Instructions', multiline: true },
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
              <Button type="submit" disabled={activeForm.isPending} className="w-full sm:w-auto">
                {activeForm.isPending
                  ? 'Saving...'
                  : isEditing
                    ? 'Save Changes'
                    : 'Add Payment Method'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
