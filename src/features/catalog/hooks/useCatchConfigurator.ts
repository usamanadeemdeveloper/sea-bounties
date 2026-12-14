'use client';

import { useMemo, useState } from 'react';
import type { CatchBatchItem, CutOption } from '../types/catalog.types';
import {
  calculateCatchLinePricePkr,
  getAvailableWeightPresets,
  getDefaultCutOption,
} from '../services/pricing.service';
import { useCart } from '@/features/cart/hooks/useCart';
import { useToast } from '@/components/ui/ToastContext';

export function useCatchConfigurator(item: CatchBatchItem) {
  const { addItem, openDrawer } = useCart();
  const { showToast } = useToast();

  const weightPresets = useMemo(() => getAvailableWeightPresets(item), [item]);
  const defaultCut = useMemo(() => getDefaultCutOption(item.allowedCuts), [item.allowedCuts]);

  const [selectedWeightGrams, setSelectedWeightGrams] = useState<number>(
    weightPresets[1] ?? weightPresets[0] ?? item.minOrderGrams
  );
  const [selectedCut, setSelectedCut] = useState<CutOption | null>(defaultCut);
  const [justAdded, setJustAdded] = useState(false);

  const effectiveWeightGrams = useMemo(() => {
    if (weightPresets.includes(selectedWeightGrams)) {
      return selectedWeightGrams;
    }
    return weightPresets[weightPresets.length - 1] ?? item.minOrderGrams;
  }, [weightPresets, selectedWeightGrams, item.minOrderGrams]);

  const linePricePkr = useMemo(() => {
    const cutFee = selectedCut?.feePerKgPkr ?? 0;
    return calculateCatchLinePricePkr(item.pricePerKgPkr, cutFee, effectiveWeightGrams);
  }, [item.pricePerKgPkr, selectedCut, effectiveWeightGrams]);

  const isOutOfStock =
    item.remainingGrams < item.minOrderGrams || effectiveWeightGrams > item.remainingGrams;

  function handleSelectCut(cutId: string) {
    const match = item.allowedCuts.find((c) => c.id === cutId) ?? null;
    setSelectedCut(match);
  }

  function handleAddToCart() {
    if (!selectedCut || isOutOfStock) return;
    addItem({
      batchId: item.batchId,
      speciesSlug: item.species.slug,
      speciesName: item.species.name,
      localName: item.species.localName,
      imageUrl: item.species.imageUrl,
      cutOptionId: selectedCut.id,
      cutLabel: selectedCut.label,
      weightGrams: effectiveWeightGrams,
      pricePerKgPkr: item.pricePerKgPkr,
      cutFeePerKgPkr: selectedCut.feePerKgPkr,
      maxAvailableGrams: item.remainingGrams,
    });
    setJustAdded(true);
    showToast(`Added ${item.species.name} (${selectedCut.label}) to basket.`, 'success');
    openDrawer();
    setTimeout(() => setJustAdded(false), 1800);
  }

  return {
    weightPresets,
    selectedWeightGrams: effectiveWeightGrams,
    setSelectedWeightGrams,
    selectedCut,
    handleSelectCut,
    linePricePkr,
    isOutOfStock,
    justAdded,
    handleAddToCart,
  };
}
