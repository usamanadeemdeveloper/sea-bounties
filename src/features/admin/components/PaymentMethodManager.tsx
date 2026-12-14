'use client';

import { Plus, ShieldCheck } from 'lucide-react';
import type { PaymentMethodOption } from '@/features/catalog/types/catalog.types';
import { usePaymentMethodManager } from '../hooks/usePaymentMethodManager';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_PRIMARY_BTN_CLASS,
  ADMIN_TEXTAREA_CLASS,
  AdminFormDialog,
} from './AdminFormDialog';
import { PaymentMethodMobileList } from './PaymentMethodMobileList';
import { PaymentMethodTable } from './PaymentMethodTable';
import { TranslationOverrideFields } from './TranslationOverrideFields';

export function PaymentMethodManager({
  paymentMethods,
}: {
  paymentMethods: PaymentMethodOption[];
}) {
  const {
    dialogOpen,
    setDialogOpen,
    editing,
    isEditing,
    isCod,
    effectiveRequiresProof,
    setRequiresProof,
    activeForm,
    openCreate,
    openEdit,
  } = usePaymentMethodManager();

  return (
    <div className="space-y-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-bold text-ocean-950">
            Payment Methods ({paymentMethods.length})
          </h2>
          <p className="text-xs text-ocean-900/70">
            Add or customize checkout payment options (COD, JazzCash, Easypaisa,
            SadaPay, Bank IBFT / Raast) and account details for automated
            screenshot verification.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreate}
          className={ADMIN_PRIMARY_BTN_CLASS}
        >
          <Plus className="h-4 w-4" />
          Add Payment Method
        </Button>
      </div>

      <PaymentMethodMobileList
        paymentMethods={paymentMethods}
        onEdit={openEdit}
      />

      <PaymentMethodTable paymentMethods={paymentMethods} onEdit={openEdit} />

      <AdminFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title={isEditing ? 'Edit Payment Method' : 'Add Payment Method'}
        description="Customers will see active options at checkout. Methods with receipt proof enabled automatically show account details & AI screenshot verification on order confirmation."
        formKey={editing?.id ?? 'new-payment-method'}
        action={activeForm.formAction}
        hiddenInputs={
          editing ? (
            <input type="hidden" name="methodId" value={editing.id} />
          ) : (
            <input
              type="hidden"
              name="sortOrder"
              value={paymentMethods.length + 1}
            />
          )
        }
        errorMessage={
          activeForm.state.status === 'error' ? activeForm.state.message : null
        }
        submitLabel={isEditing ? 'Save Changes' : 'Add Payment Method'}
        isPending={activeForm.isPending}
        maxWidthClass="sm:max-w-lg"
      >
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">
            Method Name
          </Label>
          <Input
            name="label"
            defaultValue={editing?.label ?? ''}
            required
            placeholder="e.g. SadaPay / Raast, Meezan Bank IBFT, JazzCash"
            className={ADMIN_INPUT_CLASS}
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
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
          <div className="min-w-0 pr-1">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ocean-950">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-ocean-600" />
              Require Payment Screenshot &amp; AI Check
            </p>
            <p className="text-xs text-ocean-900/65">
              {isCod
                ? 'Cash on Delivery always skips screenshot verification.'
                : 'Turn off for Cash on Delivery; turn on for wallets & bank transfers'}
            </p>
          </div>

          <Switch
            className="shrink-0"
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
                  className={ADMIN_INPUT_CLASS}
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
                  className={ADMIN_INPUT_CLASS}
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
                className={ADMIN_TEXTAREA_CLASS}
              />
            </div>
          </div>
        )}

        {editing && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-sand-200 bg-sand-50/70 px-3.5 py-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-ocean-950">
                Method Active
              </p>
              <p className="text-xs text-ocean-900/65">
                Pause to hide this payment option at checkout
              </p>
            </div>

            <Switch
              className="shrink-0"
              name="isActive"
              defaultChecked={editing.isActive ?? true}
            />
          </div>
        )}

        <TranslationOverrideFields
          fields={[
            { key: 'label', label: 'Method Name' },
            { key: 'description', label: 'Subtitle' },
            {
              key: 'instructions',
              label: 'Instructions',
              multiline: true,
            },
          ]}
          translations={editing?.translations}
        />
      </AdminFormDialog>
    </div>
  );
}
