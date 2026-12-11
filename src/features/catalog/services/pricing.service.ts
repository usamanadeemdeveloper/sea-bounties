import type { CatchBatchItem, CutOption } from '../types/catalog.types';

const WEIGHT_PRESETS_GRAMS = [500, 1000, 1500, 2000, 3000] as const;

/**
 * Computes the authoritative PKR price for a catch batch item given weight in grams and cut option.
 */
export function calculateCatchLinePricePkr(
  pricePerKgPkr: number,
  cutFeePerKgPkr: number,
  weightGrams: number
): number {
  const effectivePerKg = pricePerKgPkr + cutFeePerKgPkr;
  return Math.round((effectivePerKg * weightGrams) / 1000);
}

/**
 * Returns valid selectable weight presets constrained by batch minimum and remaining stock.
 */
export function getAvailableWeightPresets(item: CatchBatchItem): number[] {
  return WEIGHT_PRESETS_GRAMS.filter(
    (grams) => grams >= item.minOrderGrams && grams <= item.remainingGrams
  );
}

/**
 * Resolves the default cut option for a batch item safely.
 */
export function getDefaultCutOption(cuts: CutOption[]): CutOption | null {
  return cuts[0] ?? null;
}

/**
 * Computes remaining stock percentage for urgency badges (e.g., "Low Morning Stock").
 */
export function getRemainingStockPercent(item: CatchBatchItem): number {
  if (item.totalGrams <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((item.remainingGrams / item.totalGrams) * 100)));
}
