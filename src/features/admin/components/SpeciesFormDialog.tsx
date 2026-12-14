'use client';

import { Sparkles } from 'lucide-react';
import type { CategoryInfo, CutOption, SpeciesInfo } from '@/features/catalog/types/catalog.types';
import {
  type SpeciesPrefillData,
  useSpeciesFormDialog,
} from '../hooks/useSpeciesFormDialog';
import {
  ADMIN_INPUT_CLASS,
  ADMIN_PRIMARY_BTN_CLASS,
  ADMIN_TEXTAREA_CLASS,
} from './AdminFormDialog';
import { SpeciesTranslationFields } from './SpeciesTranslationFields';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/checkbox';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { ImageLightbox } from '@/components/ui/ImageLightbox';

interface SpeciesFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  species: SpeciesInfo | null;
  prefill?: SpeciesPrefillData | null;
  categories: CategoryInfo[];
  cutOptions: CutOption[];
}

export function SpeciesFormDialog({
  open,
  onOpenChange,
  species,
  prefill,
  categories,
  cutOptions,
}: SpeciesFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90dvh] flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white p-0 sm:max-w-lg">
        <DialogHeader className="shrink-0 px-5 pt-5">
          <DialogTitle className="text-lg font-bold text-ocean-950">
            {species ? `Edit ${species.name}` : 'Add New Fish Species'}
          </DialogTitle>
          <DialogDescription className="text-xs text-ocean-900/70">
            Type the fish name and tap AI Auto-Fill, or enter details manually.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <SpeciesFormBody
            key={species?.id ?? prefill?.name ?? 'new-species'}
            species={species}
            prefill={prefill}
            categories={categories}
            cutOptions={cutOptions}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

interface SpeciesFormBodyProps {
  species: SpeciesInfo | null;
  prefill?: SpeciesPrefillData | null;
  categories: CategoryInfo[];
  cutOptions: CutOption[];
  onClose: () => void;
}

function SpeciesFormBody({
  species,
  prefill,
  categories,
  cutOptions,
  onClose,
}: SpeciesFormBodyProps) {
  const {
    isEditing,
    state,
    formAction,
    isPending,
    imageUrl,
    setImageUrl,
    isUploading,
    uploadError,
    handleFileChange,
    name,
    setName,
    localName,
    setLocalName,
    categoryId,
    setCategoryId,
    originWaters,
    setOriginWaters,
    tasteProfile,
    setTasteProfile,
    description,
    setDescription,
    selectedCutIds,
    toggleCutSelection,
    isAutoFilling,
    categorySelectItems,
    handleAiAutofill,
  } = useSpeciesFormDialog({
    species,
    prefill,
    categories,
    cutOptions,
    onClose,
  });

  return (
    <form
      action={formAction}
      className="flex min-h-0 flex-1 flex-col overflow-hidden"
    >
      {isEditing && species && <input type="hidden" name="speciesId" value={species.id} />}

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4">
        {state.status === 'error' && state.message && (
          <p className="rounded-xl bg-coral-500/10 px-3 py-2 text-xs font-medium text-coral-600">
            {state.message}
          </p>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label className="text-xs font-semibold text-ocean-900">Fish Name</Label>
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={isAutoFilling || isPending}
              onClick={handleAiAutofill}
            >
              <Sparkles className="h-3 w-3 text-coral-500" />
              {isAutoFilling ? 'Filling...' : 'AI Auto-Fill'}
            </Button>
          </div>
          <Input
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isAutoFilling}
            required
            placeholder="e.g. Black Pomfret"
            className={`${ADMIN_INPUT_CLASS} disabled:cursor-not-allowed disabled:opacity-60`}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-ocean-900">Local Karachi Name</Label>
            {isAutoFilling ? (
              <Skeleton className="h-10 w-full rounded-xl" />
            ) : (
              <Input
                name="localName"
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                required
                placeholder="e.g. Kala Paplet"
                className={ADMIN_INPUT_CLASS}
              />
            )}
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-ocean-900">Category</Label>
            {isAutoFilling ? (
              <Skeleton className="h-10 w-full rounded-xl" />
            ) : (
              <Select
                name="categoryId"
                value={categoryId}
                onValueChange={(v) => v && setCategoryId(v)}
                items={categorySelectItems}
                required
              >
                <SelectTrigger className="h-11 w-full rounded-xl border-sand-200 bg-white text-base text-ocean-950 sm:h-10 sm:text-sm">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-ocean-900">Origin Waters</Label>
            {isAutoFilling ? (
              <Skeleton className="h-10 w-full rounded-xl" />
            ) : (
              <Input
                name="originWaters"
                value={originWaters}
                onChange={(e) => setOriginWaters(e.target.value)}
                required
                className={ADMIN_INPUT_CLASS}
              />
            )}
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-ocean-900">Taste Profile</Label>
            {isAutoFilling ? (
              <Skeleton className="h-10 w-full rounded-xl" />
            ) : (
              <Input
                name="tasteProfile"
                value={tasteProfile}
                onChange={(e) => setTasteProfile(e.target.value)}
                required
                placeholder="e.g. Rich, firm, sweet flesh"
                className={ADMIN_INPUT_CLASS}
              />
            )}
          </div>
        </div>

        <div className="space-y-1">
          <Label className="text-xs font-semibold text-ocean-900">Description</Label>
          {isAutoFilling ? (
            <Skeleton className="h-16 w-full rounded-xl" />
          ) : (
            <Textarea
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              required
              placeholder="Short description for product page & Google SEO"
              className={ADMIN_TEXTAREA_CLASS}
            />
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">
            Catch Photo (Upload or URL)
          </Label>
          <Input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={handleFileChange}
            disabled={isUploading || isAutoFilling}
            className="h-auto rounded-xl border-sand-200 bg-white py-2 text-xs text-ocean-900 file:mr-3 file:rounded-lg file:border-0 file:bg-ocean-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ocean-900"
          />
          {isUploading && (
            <p className="text-xs text-ocean-600">Uploading to catch-images...</p>
          )}
          {uploadError && <p className="text-xs text-coral-600">{uploadError}</p>}

          <div className="flex items-center gap-3">
            <ImageLightbox
              src={imageUrl}
              alt={name || 'Catch preview'}
              compact
              sizes="48px"
              className="h-11 w-11 shrink-0 rounded-xl border border-sand-200 bg-sand-100"
            />
            <Input
              name="imageUrl"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              disabled={isAutoFilling}
              required
              className={`${ADMIN_INPUT_CLASS} flex-1`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-ocean-900">Allowed Cut Styles</Label>
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-sand-200 bg-sand-50/60 p-3">
            {cutOptions.map((cut) => (
              <Label
                key={cut.id}
                className="flex cursor-pointer items-center gap-2 text-xs font-normal text-ocean-950"
              >
                <Checkbox
                  name="cutOptionIds"
                  value={cut.id}
                  disabled={isAutoFilling}
                  checked={selectedCutIds.includes(cut.id)}
                  onCheckedChange={(checked) =>
                    toggleCutSelection(cut.id, Boolean(checked))
                  }
                />
                <span>{cut.label}</span>
              </Label>
            ))}
          </div>
        </div>

        <SpeciesTranslationFields species={species} />
      </div>

      <DialogFooter className="m-0! shrink-0 flex-col! justify-end! gap-2! border-t border-sand-200 bg-sand-50/95 p-5! pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur sm:flex-row!">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className={ADMIN_PRIMARY_BTN_CLASS}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isPending || isUploading || isAutoFilling}
          className={ADMIN_PRIMARY_BTN_CLASS}
        >
          {isPending ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Species'}
        </Button>
      </DialogFooter>
    </form>
  );
}
