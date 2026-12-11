export interface CartItem {
  batchId: string;
  speciesSlug: string;
  speciesName: string;
  localName: string;
  imageUrl: string;
  cutOptionId: string;
  cutLabel: string;
  weightGrams: number;
  pricePerKgPkr: number;
  cutFeePerKgPkr: number;
  maxAvailableGrams: number;
}
