import type {
  CatchBatchItem,
  CategoryInfo,
  CutOption,
  DeliverySlotOption,
  DeliveryZone,
  PaymentMethodOption,
  StoreSettings,
} from '../types/catalog.types';

export const asActive = <T extends object>(items: T[]) =>
  items.map((item) => ({ ...item, isActive: true }));

export const FALLBACK_CATEGORIES: CategoryInfo[] = [
  {
    id: 'cat-finfish',
    slug: 'finfish',
    name: 'Whole Finfish',
    description: 'Line-caught whole fish cleaned & gutted to order.',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'cat-steaks',
    slug: 'steaks_fillets',
    name: 'Steaks & Fillets',
    description: 'Meaty center-cut steaks and boneless fillets.',
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'cat-shellfish',
    slug: 'shellfish',
    name: 'Prawns & Shellfish',
    description: 'Wild-caught Karachi jumbo prawns & coastal shellfish.',
    sortOrder: 3,
    isActive: true,
  },
];

export const FALLBACK_CUTS: Record<string, CutOption> = {
  whole: {
    id: 'cut-whole',
    slug: 'whole-cleaned',
    label: 'Whole Cleaned & Gutted',
    description: 'Scales removed, gutted, gills cleaned, ready for whole bake or fry.',
    feePerKgPkr: 0,
  },
  curry: {
    id: 'cut-curry',
    slug: 'curry-cut',
    label: 'Traditional Curry Cut',
    description: 'Uniform bone-in pieces ideal for Karachi fish salan and masala.',
    feePerKgPkr: 100,
  },
  steaks: {
    id: 'cut-steaks',
    slug: 'steaks',
    label: 'Center-Cut Steaks',
    description: 'Thick 1-inch cross-section steaks perfect for pan-sear or grill.',
    feePerKgPkr: 150,
  },
  fillets: {
    id: 'cut-fillets',
    slug: 'boneless-fillets',
    label: 'Boneless Fillets',
    description: 'Hand-trimmed fillets with pin bones removed.',
    feePerKgPkr: 300,
  },
};

export const FALLBACK_BATCHES: CatchBatchItem[] = [
  {
    batchId: 'batch-white-pomfret',
    catchDate: new Date().toISOString().slice(0, 10),
    harborSource: 'Karachi Fish Harbour (Keamari)',
    boatName: 'Al-Bahar II',
    pricePerKgPkr: 3400,
    totalGrams: 25000,
    remainingGrams: 18500,
    minOrderGrams: 500,
    species: {
      id: 'sp-pomfret',
      slug: 'white-pomfret-karachi',
      name: 'White Pomfret',
      localName: 'Sufaid Paplet',
      category: 'finfish',
      categoryName: 'Whole Finfish',
      originWaters: 'Arabian Sea — Churna & Mubarak Village',
      description:
        'Line-caught silver-white pomfret landed at dawn. Single central bone, delicate flaky meat, and zero fishy odor.',
      tasteProfile: 'Buttery, mild, sweet flesh',
      imageUrl: '/images/catch-placeholder.svg',
      isFeatured: true,
    },
    allowedCuts: [FALLBACK_CUTS.whole!, FALLBACK_CUTS.curry!],
  },
  {
    batchId: 'batch-surmai',
    catchDate: new Date().toISOString().slice(0, 10),
    harborSource: 'Ibrahim Hyderi Jetty',
    boatName: 'Samandar Star',
    pricePerKgPkr: 2600,
    totalGrams: 40000,
    remainingGrams: 32000,
    minOrderGrams: 500,
    species: {
      id: 'sp-surmai',
      slug: 'surmai-kingfish-karachi',
      name: 'Karachi Surmai (Kingfish)',
      localName: 'Surmai',
      category: 'steaks_fillets',
      categoryName: 'Steaks & Fillets',
      originWaters: 'Arabian Sea — Deep Coast',
      description:
        'Firm, meaty king mackerel prized across Karachi for tawa fry and tandoori steaks. Holds shape in curries and grills.',
      tasteProfile: 'Rich, firm, steak-like texture',
      imageUrl: '/images/catch-placeholder.svg',
      isFeatured: true,
    },
    allowedCuts: [FALLBACK_CUTS.steaks!, FALLBACK_CUTS.curry!, FALLBACK_CUTS.fillets!],
  },
  {
    batchId: 'batch-red-snapper',
    catchDate: new Date().toISOString().slice(0, 10),
    harborSource: 'Mubarak Village',
    boatName: 'Sindh Wave',
    pricePerKgPkr: 2200,
    totalGrams: 30000,
    remainingGrams: 21000,
    minOrderGrams: 500,
    species: {
      id: 'sp-snapper',
      slug: 'red-snapper-hira-karachi',
      name: 'Red Snapper',
      localName: 'Hira / Dandia',
      category: 'finfish',
      categoryName: 'Whole Finfish',
      originWaters: 'Arabian Sea — Sonmiani Shelf',
      description:
        'Vibrant coral-skinned snapper caught on hook-and-line. Crisp skin when pan-roasted and juicy, sweet white flakes.',
      tasteProfile: 'Crisp skin, subtly sweet & flaky',
      imageUrl: '/images/catch-placeholder.svg',
      isFeatured: true,
    },
    allowedCuts: [FALLBACK_CUTS.whole!, FALLBACK_CUTS.curry!, FALLBACK_CUTS.fillets!],
  },
  {
    batchId: 'batch-tiger-prawns',
    catchDate: new Date().toISOString().slice(0, 10),
    harborSource: 'Keti Bunder Landing',
    boatName: 'Delta Queen',
    pricePerKgPkr: 2950,
    totalGrams: 20000,
    remainingGrams: 6500,
    minOrderGrams: 500,
    species: {
      id: 'sp-prawns',
      slug: 'jumbo-tiger-prawns-karachi',
      name: 'Jumbo Tiger Prawns',
      localName: 'Jhinga (Jumbo)',
      category: 'shellfish',
      categoryName: 'Prawns & Shellfish',
      originWaters: 'Indus Delta & Keti Bunder',
      description:
        'Wild-caught jumbo prawns deveined and chilled in food-grade ice immediately at the harbor.',
      tasteProfile: 'Snappy, sweet, briny coastal flavor',
      imageUrl: '/images/catch-placeholder.svg',
      isFeatured: true,
    },
    allowedCuts: [FALLBACK_CUTS.whole!],
  },
];

export const FALLBACK_ZONES: DeliveryZone[] = [
  {
    id: 'zone-dha-clifton',
    slug: 'dha-clifton',
    name: 'DHA & Clifton (All Phases)',
    feePkr: 250,
    freeAbovePkr: 6000,
    estimatedWindow: '2–3 hrs chilled van',
  },
  {
    id: 'zone-pechs',
    slug: 'pechs-bahadurabad',
    name: 'PECHS, Bahadurabad & Tariq Road',
    feePkr: 300,
    freeAbovePkr: 6500,
    estimatedWindow: '3–4 hrs chilled van',
  },
  {
    id: 'zone-gulshan-johar',
    slug: 'gulshan-johar',
    name: 'Gulshan-e-Iqbal & Gulistan-e-Johar',
    feePkr: 350,
    freeAbovePkr: 7500,
    estimatedWindow: '3–4 hrs chilled van',
  },
  {
    id: 'zone-north-nazimabad',
    slug: 'north-nazimabad',
    name: 'North Nazimabad & Federal B Area',
    feePkr: 400,
    freeAbovePkr: 8000,
    estimatedWindow: '4–5 hrs chilled van',
  },
];

export const FALLBACK_SLOTS: DeliverySlotOption[] = [
  {
    id: 'slot-morning',
    slug: 'morning_8_12',
    label: 'Morning (8:00 AM – 12:00 PM)',
    sortOrder: 1,
  },
  {
    id: 'slot-evening',
    slug: 'evening_4_8',
    label: 'Evening (4:00 PM – 8:00 PM)',
    sortOrder: 2,
  },
];

export const FALLBACK_STORE_SETTINGS: StoreSettings = {
  heroBadgeText: 'Landed Daily at Keamari & Ibrahim Hyderi',
  harborNotice: null,
  isStoreOpen: true,
};

export const FALLBACK_PAYMENT_METHODS: PaymentMethodOption[] = [
  {
    id: 'pm-cod',
    slug: 'cod',
    label: 'Cash on Delivery (COD)',
    description: 'Pay cash to our chilled-van rider upon delivery.',
    requiresProof: false,
    accountTitle: null,
    accountNumber: null,
    instructions: 'Keep exact cash ready when our rider arrives.',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'pm-jazzcash',
    slug: 'jazzcash_easypaisa',
    label: 'JazzCash / Easypaisa',
    description: 'Instant mobile wallet transfer before dispatch.',
    requiresProof: true,
    accountTitle: 'Sea Bounties Karachi',
    accountNumber: '0300-0000000',
    instructions: 'Send the exact total to our mobile wallet and upload your screenshot below.',
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'pm-bank',
    slug: 'bank_transfer',
    label: 'Bank Transfer (IBFT / Raast)',
    description: 'Direct bank IBFT or Raast transfer.',
    requiresProof: true,
    accountTitle: 'Sea Bounties Karachi',
    accountNumber: 'PK00MEZN0000000000000000',
    instructions: 'Transfer via IBFT or Raast and upload your receipt screenshot below.',
    sortOrder: 3,
    isActive: true,
  },
];
