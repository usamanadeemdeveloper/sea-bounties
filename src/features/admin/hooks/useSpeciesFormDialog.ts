'use client';

import { useCallback, useMemo, useState } from 'react';
import type { CategoryInfo, CutOption, SpeciesInfo } from '@/features/catalog/types/catalog.types';
import { AdminAutofillSpeciesEndpoint } from '@/features/ai/types/ai.types';
import { API_ENDPOINTS } from '@/lib/api/endpoints';
import { HttpError, httpClient } from '@/lib/api/httpClient';
import { useToast } from '@/components/ui/ToastContext';
import { updateSpeciesAction } from '../actions/species.action';
import { useAdminActionForm } from './useAdminActionForm';
import { useCatchImageUpload } from './useCatchImageUpload';
import { useCreateSpeciesForm } from './useCreateSpeciesForm';

export interface SpeciesPrefillData {
  name: string;
  localName: string;
  categoryId: string;
  originWaters: string;
  tasteProfile: string;
  description: string;
  allowedCutIds: string[];
}

interface UseSpeciesFormDialogParams {
  species: SpeciesInfo | null;
  prefill?: SpeciesPrefillData | null;
  categories: CategoryInfo[];
  cutOptions: CutOption[];
  onClose: () => void;
}

export function useSpeciesFormDialog({
  species,
  prefill,
  categories,
  cutOptions,
  onClose,
}: UseSpeciesFormDialogParams) {
  const isEditing = species !== null;
  const createForm = useCreateSpeciesForm(onClose);
  const editForm = useAdminActionForm(updateSpeciesAction, { onSuccess: onClose });
  const { state, formAction, isPending } = isEditing ? editForm : createForm;

  const { imageUrl, setImageUrl, isUploading, uploadError, handleFileChange } =
    useCatchImageUpload(species?.imageUrl ?? '/images/catch-placeholder.svg');
  const { showToast } = useToast();

  const defaultCategoryId = useMemo(
    () =>
      species?.categoryId ??
      prefill?.categoryId ??
      (species ? categories.find((c) => c.slug === species.category)?.id : undefined) ??
      categories[0]?.id ??
      '',
    [species, prefill, categories]
  );

  const defaultCutIds = useMemo(
    () =>
      isEditing
        ? (species.allowedCutIds ??
          cutOptions.filter((c) => c.slug === 'whole-cleaned').map((c) => c.id))
        : prefill?.allowedCutIds && prefill.allowedCutIds.length > 0
          ? prefill.allowedCutIds
          : cutOptions.filter((c) => c.slug === 'whole-cleaned').map((c) => c.id),
    [isEditing, species, prefill, cutOptions]
  );

  const [name, setName] = useState(species?.name ?? prefill?.name ?? '');
  const [localName, setLocalName] = useState(species?.localName ?? prefill?.localName ?? '');
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [originWaters, setOriginWaters] = useState(
    species?.originWaters ?? prefill?.originWaters ?? 'Arabian Sea (Karachi Coast)'
  );
  const [tasteProfile, setTasteProfile] = useState(
    species?.tasteProfile ?? prefill?.tasteProfile ?? ''
  );
  const [description, setDescription] = useState(
    species?.description ?? prefill?.description ?? ''
  );
  const [selectedCutIds, setSelectedCutIds] = useState<string[]>(defaultCutIds);
  const [isAutoFilling, setIsAutoFilling] = useState(false);

  const categorySelectItems = useMemo(
    () => categories.map((cat) => ({ value: cat.id, label: cat.name })),
    [categories]
  );

  const toggleCutSelection = useCallback((cutId: string, checked: boolean) => {
    setSelectedCutIds((prev) =>
      checked ? [...new Set([...prev, cutId])] : prev.filter((id) => id !== cutId)
    );
  }, []);

  const handleAiAutofill = useCallback(async () => {
    const query = name.trim();
    if (query.length < 2 || isAutoFilling) {
      showToast('Enter a fish name first (e.g. Black Pomfret).', 'error');
      return;
    }

    setIsAutoFilling(true);
    try {
      const json = await httpClient.post<AdminAutofillSpeciesEndpoint>(
        API_ENDPOINTS.ai.admin,
        { mode: 'autofill_species', prompt: query }
      );

      if (!json.ok || !json.data) {
        showToast('Could not auto-fill species details.', 'error');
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
    } catch (error) {
      const message =
        error instanceof HttpError
          ? error.message
          : 'Network error during AI Auto-Fill.';
      showToast(message, 'error');
    } finally {
      setIsAutoFilling(false);
    }
  }, [name, isAutoFilling, showToast]);

  return {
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
  };
}
