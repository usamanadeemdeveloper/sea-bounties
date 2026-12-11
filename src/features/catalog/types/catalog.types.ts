export type FishCategory = string;

export interface CategoryInfo {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface CutOption {
  id: string;
  slug: string;
  label: string;
  description: string;
  feePerKgPkr: number;
  sortOrder?: number;
}

export interface SpeciesInfo {
  id: string;
  slug: string;
  name: string;
  localName: string;
  category: FishCategory;
  categoryId?: string;
  categoryName: string;
  originWaters: string;
  description: string;
  tasteProfile: string;
  imageUrl: string;
  isFeatured: boolean;
  allowedCutIds?: string[];
}

export interface CatchBatchItem {
  batchId: string;
  catchDate: string;
  harborSource: string;
  boatName: string | null;
  pricePerKgPkr: number;
  totalGrams: number;
  remainingGrams: number;
  minOrderGrams: number;
  isActive?: boolean;
  species: SpeciesInfo;
  allowedCuts: CutOption[];
}

export interface DeliveryZone {
  id: string;
  slug: string;
  name: string;
  feePkr: number;
  freeAbovePkr: number | null;
  estimatedWindow: string;
  isActive?: boolean;
}

export interface DeliverySlotOption {
  id: string;
  slug: string;
  label: string;
  sortOrder: number;
  isActive?: boolean;
}

export interface StoreSettings {
  heroBadgeText: string;
  harborNotice: string | null;
  isStoreOpen: boolean;
}

export interface PaymentMethodOption {
  id: string;
  slug: string;
  label: string;
  description: string;
  requiresProof: boolean;
  accountTitle: string | null;
  accountNumber: string | null;
  instructions: string | null;
  sortOrder: number;
  isActive?: boolean;
}
