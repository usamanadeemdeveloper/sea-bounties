'use client';

import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { CategoryInfo, CutOption, SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { useAdminActionForm } from '../hooks/useAdminActionForm';
import { useCreateSpeciesForm } from '../hooks/useCreateSpeciesForm';
import { useCatchImageUpload } from '../hooks/useCatchImageUpload';
import { updateSpeciesAction } from '../actions/species.action';
import { useToast } from '@/components/ui/ToastContext';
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
  categories: CategoryInfo[];
  cutOptions: CutOption[];
}

export function SpeciesFormDialog({
  open,
  onOpenChange,
  species,
  categories,
  cutOptions,
}: SpeciesFormDialogProps) {
  const isEditing = species !== null;
  const createForm = useCreateSpeciesForm(() => onOpenChange(false));
  const editForm = useAdminActionForm(updateSpeciesAction, {
    onSuccess: () => onOpenChange(false),
  });

  const { state, formAction, isPending } = isEditing ? editForm : createForm;
  const { imageUrl, setImageUrl, isUploading, uploadError, handleFileChange } =
    useCatchImageUpload();
  const { showToast } = useToast();

  const defaultCategoryId =
    species?.categoryId ??
    (species ? categories.find((c) => c.slug === species.category)?.id : undefined) ??
    categories[0]?.id ??
    '';

  const defaultCutIds = isEditing
    ? (species.allowedCutIds ?? cutOptions.filter((c) => c.slug === 'whole-cleaned').map((c) => c.id))
    : cutOptions.filter((c) => c.slug === 'whole-cleaned').map((c) => c.id);

  const [name, setName] = useState(species?.name ?? '');
  const [localName, setLocalName] = useState(species?.localName ?? '');
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [originWaters, setOriginWaters] = useState(
    species?.originWaters ?? 'Arabian Sea (Karachi Coast)'
  );
  const [tasteProfile, setTasteProfile] = useState(species?.tasteProfile ?? '');
  const [description, setDescription] = useState(species?.description ?? '');
  const [selectedCutIds, setSelectedCutIds] = useState<string[]>(defaultCutIds);
  const [isAutoFilling, setIsAutoFilling] = useState(false);

  const resolvedImageUrl =
    isEditing && imageUrl === '/images/pomfret.jpg' ? species.imageUrl : imageUrl;

  async function handleAiAutofill() {
    const query = name.trim();
    if (query.length < 2 || isAutoFilling) {
      showToast('Enter a fish name first (e.g. Black Pomfret).', 'error');
      return;
    }

    setIsAutoFilling(true);
    try {
      const res = await fetch('/api/ai/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'autofill_species', prompt: query }),
      });

      const json = (await res.json()) as {
        ok: boolean;
        message?: string;
        data?: {
          localName: string;
          originWaters: string;
          tasteProfile: string;
          description: string;
          suggestedCategoryId?: string;
          suggestedCutIds?: string[];
        };
      };

      if (!res.ok || !json.ok || !json.data) {
        showToast(json.message ?? 'Could not auto-fill species details.', 'error');
        return;
      }

      setLocalName(json.data.localName);
      setOriginWaters(json.data.originWaters);
      setTasteProfile(json.data.tasteProfile);
      setDescription(json.data.description);
      if (json.data.suggestedCategoryId) {
        setCategoryId(json.data.suggestedCategoryId);
      }
      if (json.data.suggestedCutIds && json.data.suggestedCutIds.length > 0) {
        setSelectedCutIds(json.data.suggestedCutIds);
      }
      showToast('AI filled Karachi market details!', 'success');
    } catch {
      showToast('Network error during AI Auto-Fill.', 'error');
    } finally {
      setIsAutoFilling(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl border border-sand-200 bg-white p-5 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-ocean-950">
            {isEditing ? `Edit ${species.name}` : 'Add New Fish Species'}
          </DialogTitle>
          <DialogDescription className="text-xs text-ocean-900/70">
            Type the fish name and tap AI Auto-Fill, or enter details manually.
          </DialogDescription>
        </DialogHeader>

        <form key={species?.id ?? 'new-species'} action={formAction} className="space-y-4">
          {isEditing && <input type="hidden" name="speciesId" value={species.id} />}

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
              className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950 disabled:cursor-not-allowed disabled:opacity-60"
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
                  className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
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
                  items={categories.map((cat) => ({ value: cat.id, label: cat.name }))}
                  required
                >
                  <SelectTrigger className="h-10 w-full rounded-xl border-sand-200 bg-white text-sm text-ocean-950">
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
                  className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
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
                  className="h-10 rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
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
                className="rounded-xl border-sand-200 bg-white text-sm text-ocean-950"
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
              className="h-auto rounded-xl border-sand-200 bg-white py-1.5 text-xs text-ocean-900 file:mr-3 file:rounded-lg file:border-0 file:bg-ocean-100 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-ocean-900"
            />
            {isUploading && (
              <p className="text-xs text-ocean-600">Uploading to catch-images...</p>
            )}
            {uploadError && <p className="text-xs text-coral-600">{uploadError}</p>}

            <div className="flex items-center gap-3">
              <ImageLightbox
                src={resolvedImageUrl}
                alt={name || 'Catch preview'}
                compact
                sizes="48px"
                className="h-11 w-11 shrink-0 rounded-xl border border-sand-200 bg-sand-100"
              />
              <Input
                name="imageUrl"
                value={resolvedImageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                disabled={isAutoFilling}
                required
                className="h-10 flex-1 rounded-xl border-sand-200 bg-white text-xs text-ocean-900/80"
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
                    onCheckedChange={(checked) => {
                      setSelectedCutIds((prev) =>
                        checked
                          ? [...new Set([...prev, cut.id])]
                          : prev.filter((id) => id !== cut.id)
                      );
                    }}
                  />
                  <span>{cut.label}</span>
                </Label>
              ))}
            </div>
          </div>

          <details className="rounded-xl border border-sand-200 bg-sand-50/60 p-3">
            <summary className="cursor-pointer text-xs font-semibold text-ocean-900">
              Urdu &amp; Roman Urdu Translations (auto-generated on save if left blank)
            </summary>
            <div className="mt-3 space-y-3 border-t border-sand-200/80 pt-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Urdu Name (اردو نام)
                  </Label>
                  <Input
                    name="ur_name"
                    dir="rtl"
                    defaultValue={species?.translations?.ur?.name ?? ''}
                    placeholder="Auto-filled on save"
                    className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Roman Urdu Name
                  </Label>
                  <Input
                    name="roman_name"
                    defaultValue={species?.translations?.roman?.name ?? ''}
                    placeholder="Auto-filled on save"
                    className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Urdu Local Name
                  </Label>
                  <Input
                    name="ur_localName"
                    dir="rtl"
                    defaultValue={species?.translations?.ur?.localName ?? ''}
                    placeholder="Auto-filled on save"
                    className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Roman Local Name
                  </Label>
                  <Input
                    name="roman_localName"
                    defaultValue={species?.translations?.roman?.localName ?? ''}
                    placeholder="Auto-filled on save"
                    className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Urdu Origin Waters
                  </Label>
                  <Input
                    name="ur_originWaters"
                    dir="rtl"
                    defaultValue={species?.translations?.ur?.originWaters ?? ''}
                    placeholder="Auto-filled on save"
                    className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Roman Origin Waters
                  </Label>
                  <Input
                    name="roman_originWaters"
                    defaultValue={species?.translations?.roman?.originWaters ?? ''}
                    placeholder="Auto-filled on save"
                    className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Urdu Taste Profile
                  </Label>
                  <Input
                    name="ur_tasteProfile"
                    dir="rtl"
                    defaultValue={species?.translations?.ur?.tasteProfile ?? ''}
                    placeholder="Auto-filled on save"
                    className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Roman Taste Profile
                  </Label>
                  <Input
                    name="roman_tasteProfile"
                    defaultValue={species?.translations?.roman?.tasteProfile ?? ''}
                    placeholder="Auto-filled on save"
                    className="h-9 rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Urdu Description
                  </Label>
                  <Textarea
                    name="ur_description"
                    dir="rtl"
                    rows={2}
                    defaultValue={species?.translations?.ur?.description ?? ''}
                    placeholder="Auto-filled on save"
                    className="rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] font-semibold text-ocean-900/80">
                    Roman Description
                  </Label>
                  <Textarea
                    name="roman_description"
                    rows={2}
                    defaultValue={species?.translations?.roman?.description ?? ''}
                    placeholder="Auto-filled on save"
                    className="rounded-lg border-sand-200 bg-white text-xs text-ocean-950"
                  />
                </div>
              </div>
            </div>
          </details>

          <DialogFooter className="-mx-5 -mb-5 mt-2 rounded-b-2xl border-t border-sand-200 bg-sand-50/80 px-5 py-3.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || isUploading || isAutoFilling}
              className="w-full sm:w-auto"
            >
              {isPending ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Species'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
