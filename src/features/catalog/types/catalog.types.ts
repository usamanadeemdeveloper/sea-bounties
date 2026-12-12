export type FishCategory = string;

export type LocaleTranslationsMap = Record<string, Record<string, string>>;

export interface CategoryInfo {
  id: string;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  translations?: LocaleTranslationsMap;
}

export interface CutOption {
  id: string;
  slug: string;
  label: string;
  description: string;
  feePerKgPkr: number;
  sortOrder?: number;
  translations?: LocaleTranslationsMap;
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
  translations?: LocaleTranslationsMap;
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
  translations?: LocaleTranslationsMap;
}

export interface DeliverySlotOption {
  id: string;
  slug: string;
  label: string;
  sortOrder: number;
  isActive?: boolean;
  translations?: LocaleTranslationsMap;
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
  translations?: LocaleTranslationsMap;
}
