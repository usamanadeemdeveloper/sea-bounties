'use client';

import { useCreateCategoryForm } from '../hooks/useCreateCategoryForm';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ADMIN_INPUT_CLASS, AdminFormDialog } from './AdminFormDialog';
import { TranslationOverrideFields } from './TranslationOverrideFields';

interface CopilotCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefill: { name: string; description: string };
  sortOrder: number;
}

export function CopilotCategoryDialog({
  open,
  onOpenChange,
  prefill,
  sortOrder,
}: CopilotCategoryDialogProps) {
  const { state, formAction, isPending } = useCreateCategoryForm(() => onOpenChange(false));

  return (
    <AdminFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Add Seafood Category"
      description="Prefilled by Harbor AI Copilot — review and save to publish."
      formKey={prefill.name}
      action={formAction}
      hiddenInputs={<input type="hidden" name="sortOrder" value={sortOrder} />}
      errorMessage={state.status === 'error' ? state.message : null}
      submitLabel="Create Category"
      isPending={isPending}
    >
      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-ocean-900">Category Name</Label>
        <Input
          name="name"
          defaultValue={prefill.name}
          required
          className={ADMIN_INPUT_CLASS}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-semibold text-ocean-900">Description</Label>
        <Input
          name="description"
          defaultValue={prefill.description}
          className={ADMIN_INPUT_CLASS}
        />
      </div>

      <TranslationOverrideFields
        fields={[
          { key: 'name', label: 'Name' },
          { key: 'description', label: 'Description' },
        ]}
      />
    </AdminFormDialog>
  );
}
