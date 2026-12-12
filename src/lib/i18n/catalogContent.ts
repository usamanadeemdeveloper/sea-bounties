import type {
  CategoryInfo,
  CutOption,
  DeliverySlotOption,
  DeliveryZone,
  PaymentMethodOption,
  SpeciesInfo,
  StoreSettings,
} from '@/features/catalog/types/catalog.types';
import type { Locale } from './translations';

interface LocalizedSpeciesCopy {
  name: string;
  localName: string;
  originWaters: string;
  description: string;
  tasteProfile: string;
}

const SPECIES_BY_SLUG: Record<string, Record<Exclude<Locale, 'en'>, LocalizedSpeciesCopy>> = {
  'white-pomfret-karachi': {
    ur: {
      name: 'سفید پاپلیٹ',
      localName: 'سفید پاپلیٹ',
      originWaters: 'بحیرہ عرب — چرنا اور مبارک ولیج',
      description:
        'فجر کے وقت کشتی سے اتاری گئی تازہ سفید پاپلیٹ۔ درمیان میں صرف ایک کانٹا، نرم و ملائم گوشت اور بغیر کسی ناگوار بو کے۔',
      tasteProfile: 'مکھن جیسا نرم، ہلکا میٹھا اور لذیذ گوشت',
    },
    roman: {
      name: 'Sufaid Paplet (White Pomfret)',
      localName: 'Sufaid Paplet',
      originWaters: 'Samandar — Churna aur Mubarak Village',
      description:
        'Fajr ke waqt kashti se utari gayi taza sufaid paplet. Beech mein sirf aik kanta, narm gosht aur bilkul saaf zaiqa.',
      tasteProfile: 'Makhan jaisa narm, halka meetha aur lazeez gosht',
    },
  },
  'surmai-kingfish-karachi': {
    ur: {
      name: 'کراچی سرمئی (کنگ فش)',
      localName: 'سرمئی',
      originWaters: 'بحیرہ عرب — گہرا سمندر',
      description:
        'کراچی میں توا فرائی اور تندوری اسٹیکس کے لیے سب سے پسندیدہ مضبوط گوشت والی سرمئی۔ سالن اور گرِل میں بھی ٹوٹتی نہیں۔',
      tasteProfile: 'بھرپور ذائقہ، مضبوط اور اسٹیک جیسا گوشت',
    },
    roman: {
      name: 'Karachi Surmai (Kingfish)',
      localName: 'Surmai',
      originWaters: 'Samandar — Gehra Samandar',
      description:
        'Karachi mein tawa fry aur tandoori steaks ke liye sab se pasandida mazboot gosht wali surmai. Salan aur grill mein bhi toot-ti nahi.',
      tasteProfile: 'Bharpoor zaiqa, mazboot aur steak jaisa gosht',
    },
  },
  'red-snapper-hira-karachi': {
    ur: {
      name: 'ہیرا / دندیا (ریڈ اسنیپر)',
      localName: 'ہیرا / دندیا',
      originWaters: 'بحیرہ عرب — سونمیانی ساحل',
      description:
        'کانٹے سے پکڑی گئی شوخ رنگ کی تازہ ہیرا مچھلی۔ بھوننے پر کرکری کھال اور اندر سے رس دار سفید گوشت۔',
      tasteProfile: 'کرکری کھال، ہلکا میٹھا اور کھلتا ہوا گوشت',
    },
    roman: {
      name: 'Hira / Dandia (Red Snapper)',
      localName: 'Hira / Dandia',
      originWaters: 'Samandar — Sonmiani Sahil',
      description:
        'Kante se pakri gayi taza hira machli. Fry ya roast karne par crisp skin aur andar se rasdar sufaid gosht.',
      tasteProfile: 'Crisp skin, halka meetha aur khulta hua gosht',
    },
  },
  'jumbo-tiger-prawns-karachi': {
    ur: {
      name: 'جمبو ٹائیگر جھینگا',
      localName: 'جمبو جھینگا',
      originWaters: 'انڈس ڈیلٹا اور کیٹی بندر',
      description:
        'بندرگاہ پر فوراً صاف کر کے فوڈ گریڈ برف میں ٹھنڈے کیے گئے تازہ سمندری جمبو جھینگے۔',
      tasteProfile: 'تازہ، ہلکا میٹھا اور کرکرا سمندری ذائقہ',
    },
    roman: {
      name: 'Jumbo Tiger Jhinga (Prawns)',
      localName: 'Jumbo Jhinga',
      originWaters: 'Indus Delta aur Keti Bunder',
      description:
        'Bandar-gah par foran saaf kar ke food-grade barf mein thanday kiye gaye taza samandari jumbo jhingay.',
      tasteProfile: 'Taza, halka meetha aur karara samandari zaiqa',
    },
  },
};

const CATEGORIES_BY_SLUG: Record<
  string,
  Record<Exclude<Locale, 'en'>, { name: string; description: string }>
> = {
  finfish: {
    ur: {
      name: 'سالم اور سالن والی مچھلی',
      description: 'آپ کے آرڈر پر تازہ صفائی اور کٹائی کے ساتھ سالم مچھلی۔',
    },
    roman: {
      name: 'Sabut aur Salan Wali Machli',
      description: 'Aap ke order par taza safai aur cutting ke sath sabut machli.',
    },
  },
  steaks_fillets: {
    ur: {
      name: 'اسٹیکس اور بون لیس فِلے',
      description: 'موٹے اسٹیکس اور بغیر کانٹے کے صاف فِلے۔',
    },
    roman: {
      name: 'Steaks aur Boneless Fillets',
      description: 'Motay steaks aur bina kante ke saaf fillets.',
    },
  },
  shellfish: {
    ur: {
      name: 'جھینگا اور شیل فش',
      description: 'کراچی کے تازہ سمندری جمبو جھینگے۔',
    },
    roman: {
      name: 'Jhinga aur Shellfish',
      description: 'Karachi ke taza samandari jumbo jhingay.',
    },
  },
};

const CUTS_BY_SLUG: Record<
  string,
  Record<Exclude<Locale, 'en'>, { label: string; description: string }>
> = {
  'whole-cleaned': {
    ur: {
      label: 'سالم صاف شدہ',
      description: 'چھلکے، آنتیں اور گلپھڑے صاف — فرائی یا بیک کرنے کے لیے بالکل تیار۔',
    },
    roman: {
      label: 'Sabut Saaf Shuda',
      description: 'Chhilke aur andar se bilkul saaf — fry ya bake karne ke liye tayyar.',
    },
  },
  'curry-cut': {
    ur: {
      label: 'روایتی سالن کٹ',
      description: 'کراچی مچھلی سالن اور مصالحے کے لیے برابر سائز کے ٹکڑے۔',
    },
    roman: {
      label: 'Salan Cut (Karachi Style)',
      description: 'Karachi machli salan aur masalay ke liye barabar size ke tukray.',
    },
  },
  steaks: {
    ur: {
      label: 'درمیانی اسٹیکس',
      description: '1 انچ موٹے ٹکڑے — توا فرائی یا گرِل کے لیے بہترین۔',
    },
    roman: {
      label: 'Motay Steaks (1-inch)',
      description: '1 inch motay tukray — tawa fry ya grill ke liye behtareen.',
    },
  },
  'boneless-fillets': {
    ur: {
      label: 'بغیر کانٹے کے فِلے',
      description: 'ہاتھ سے تمام باریک کانٹے نکال کر تیار کیے گئے صاف فِلے۔',
    },
    roman: {
      label: 'Bina Kante Ke Fillets',
      description: 'Haath se tamam bareek kantay nikaal kar tayyar kiye gaye saaf fillets.',
    },
  },
};

const HARBORS: Record<string, Record<Exclude<Locale, 'en'>, string>> = {
  'Karachi Fish Harbour (Keamari)': {
    ur: 'کراچی فش ہاربر (کیماڑی)',
    roman: 'Karachi Fish Harbour (Keamari)',
  },
  'Ibrahim Hyderi Jetty': {
    ur: 'ابراہیم حیدری جیٹی',
    roman: 'Ibrahim Hyderi Jetty',
  },
  'Mubarak Village': {
    ur: 'مبارک ولیج',
    roman: 'Mubarak Village',
  },
  'Keti Bunder Landing': {
    ur: 'کیٹی بندر لینڈنگ',
    roman: 'Keti Bunder Landing',
  },
};

const ZONES_BY_SLUG: Record<
  string,
  Record<Exclude<Locale, 'en'>, { name: string; estimatedWindow: string }>
> = {
  'dha-clifton': {
    ur: {
      name: 'ڈیفنس اور کلفٹن (تمام فیزز)',
      estimatedWindow: '2–3 گھنٹے (ٹھنڈی وین)',
    },
    roman: {
      name: 'DHA aur Clifton (All Phases)',
      estimatedWindow: '2–3 ghantay (thandi van)',
    },
  },
  'pechs-bahadurabad': {
    ur: {
      name: 'پی ای سی ایچ ایس، بہادرآباد اور طارق روڈ',
      estimatedWindow: '3–4 گھنٹے (ٹھنڈی وین)',
    },
    roman: {
      name: 'PECHS, Bahadurabad aur Tariq Road',
      estimatedWindow: '3–4 ghantay (thandi van)',
    },
  },
  'gulshan-johar': {
    ur: {
      name: 'گلشنِ اقبال اور گلستانِ جوہر',
      estimatedWindow: '3–4 گھنٹے (ٹھنڈی وین)',
    },
    roman: {
      name: 'Gulshan-e-Iqbal aur Gulistan-e-Johar',
      estimatedWindow: '3–4 ghantay (thandi van)',
    },
  },
  'north-nazimabad': {
    ur: {
      name: 'نارتھ ناظم آباد اور فیڈرل بی ایریا',
      estimatedWindow: '4–5 گھنٹے (ٹھنڈی وین)',
    },
    roman: {
      name: 'North Nazimabad aur Federal B Area',
      estimatedWindow: '4–5 ghantay (thandi van)',
    },
  },
};

const SLOTS_BY_SLUG: Record<string, Record<Exclude<Locale, 'en'>, string>> = {
  morning_8_12: {
    ur: 'صبح (8:00 تا 12:00 بجے)',
    roman: 'Subah (8:00 AM – 12:00 PM)',
  },
  evening_4_8: {
    ur: 'شام (4:00 تا 8:00 بجے)',
    roman: 'Shaam (4:00 PM – 8:00 PM)',
  },
};

const PAYMENTS_BY_SLUG: Record<
  string,
  Record<Exclude<Locale, 'en'>, { label: string; description: string; instructions: string }>
> = {
  cod: {
    ur: {
      label: 'کیش آن ڈیلیوری (COD)',
      description: 'ڈیلیوری کے وقت ٹھنڈی وین کے رائیڈر کو نقد ادائیگی کریں۔',
      instructions: 'جب ہمارا رائیڈر پہنچے تو مکمل نقد رقم تیار رکھیں۔',
    },
    roman: {
      label: 'Cash on Delivery (COD)',
      description: 'Delivery ke waqt thandi van ke rider ko cash dein.',
      instructions: 'Jab hamara rider pohanche to mukammal cash tayyar rakhein.',
    },
  },
  jazzcash_easypaisa: {
    ur: {
      label: 'جاز کیش / ایزی پیسہ',
      description: 'ڈسپیچ سے پہلے فوری موبائل والٹ ٹرانسفر۔',
      instructions: 'نیچے دیے گئے نمبر پر مکمل رقم بھیجیں اور اسکرین شاٹ اپ لوڈ کریں۔',
    },
    roman: {
      label: 'JazzCash / Easypaisa',
      description: 'Dispatch se pehle foran mobile wallet transfer.',
      instructions: 'Neeche diye gaye number par puri raqam bhejein aur screenshot upload karein.',
    },
  },
  bank_transfer: {
    ur: {
      label: 'بینک ٹرانسفر (IBFT / راست)',
      description: 'براہِ راست بینک یا راست ٹرانسفر۔',
      instructions: 'IBFT یا راست کے ذریعے رقم منتقل کر کے رسید اپ لوڈ کریں۔',
    },
    roman: {
      label: 'Bank Transfer (IBFT / Raast)',
      description: 'Seedha bank ya Raast transfer.',
      instructions: 'IBFT ya Raast ke zariye raqam bhej kar receipt upload karein.',
    },
  },
};

export function localizeSpecies(species: SpeciesInfo, locale: Locale): SpeciesInfo {
  if (locale === 'en') return species;
  const db = species.translations?.[locale];
  const fallback = SPECIES_BY_SLUG[species.slug]?.[locale];
  if (!db && !fallback) return species;
  return {
    ...species,
    name: db?.name || fallback?.name || species.name,
    localName: db?.localName || fallback?.localName || species.localName,
    originWaters: db?.originWaters || fallback?.originWaters || species.originWaters,
    description: db?.description || fallback?.description || species.description,
    tasteProfile: db?.tasteProfile || fallback?.tasteProfile || species.tasteProfile,
  };
}

export function localizeSpeciesName(slug: string, fallback: string, locale: Locale): string {
  if (locale === 'en') return fallback;
  return SPECIES_BY_SLUG[slug]?.[locale]?.name ?? fallback;
}

export function localizeCategory(category: CategoryInfo, locale: Locale): CategoryInfo {
  if (locale === 'en') return category;
  const db = category.translations?.[locale];
  const fallback = CATEGORIES_BY_SLUG[category.slug]?.[locale];
  if (!db && !fallback) return category;
  return {
    ...category,
    name: db?.name || fallback?.name || category.name,
    description: db?.description || fallback?.description || category.description,
  };
}

export function localizeCutOption(cut: CutOption, locale: Locale): CutOption {
  if (locale === 'en') return cut;
  const db = cut.translations?.[locale];
  const fallback = CUTS_BY_SLUG[cut.slug]?.[locale];
  if (!db && !fallback) return cut;
  return {
    ...cut,
    label: db?.label || fallback?.label || cut.label,
    description: db?.description || fallback?.description || cut.description,
  };
}

export function localizeHarborSource(source: string, locale: Locale): string {
  if (locale === 'en') return source;
  return HARBORS[source]?.[locale] ?? source;
}

export function localizeDeliveryZone(zone: DeliveryZone, locale: Locale): DeliveryZone {
  if (locale === 'en') return zone;
  const db = zone.translations?.[locale];
  const fallback = ZONES_BY_SLUG[zone.slug]?.[locale];
  if (!db && !fallback) return zone;
  return {
    ...zone,
    name: db?.name || fallback?.name || zone.name,
    estimatedWindow: db?.estimatedWindow || fallback?.estimatedWindow || zone.estimatedWindow,
  };
}

export function localizeDeliverySlot(slot: DeliverySlotOption, locale: Locale): DeliverySlotOption {
  if (locale === 'en') return slot;
  const db = slot.translations?.[locale];
  const fallback = SLOTS_BY_SLUG[slot.slug]?.[locale];
  if (!db && !fallback) return slot;
  return {
    ...slot,
    label: db?.label || fallback || slot.label,
  };
}

export function localizePaymentMethod(
  method: PaymentMethodOption,
  locale: Locale
): PaymentMethodOption {
  if (locale === 'en') return method;
  const db = method.translations?.[locale];
  const fallback = PAYMENTS_BY_SLUG[method.slug]?.[locale];
  if (!db && !fallback) return method;
  return {
    ...method,
    label: db?.label || fallback?.label || method.label,
    description: db?.description || fallback?.description || method.description,
    instructions: db?.instructions || fallback?.instructions || method.instructions,
  };
}

export function localizeStoreSettings(settings: StoreSettings, locale: Locale): StoreSettings {
  if (locale === 'en') return settings;
  const defaultBadge = 'Landed Daily at Keamari & Ibrahim Hyderi';
  if (settings.heroBadgeText !== defaultBadge) return settings;
  return {
    ...settings,
    heroBadgeText:
      locale === 'ur'
        ? 'کیماڑی اور ابراہیم حیدری سے روزانہ تازہ آمد'
        : 'Keamari aur Ibrahim Hyderi se rozana taza aamad',
  };
}

export function formatWeightLocalized(grams: number, locale: Locale): string {
  if (grams < 1000) {
    return locale === 'ur' ? `${grams} گرام` : `${grams} g`;
  }
  const kg = grams / 1000;
  const num = Number.isInteger(kg) ? `${kg}` : kg.toFixed(1);
  return locale === 'ur' ? `${num} کلو` : `${num} kg`;
}

export function formatPkrLocalized(amount: number, locale: Locale): string {
  const formatted = amount.toLocaleString('en-PK');
  return locale === 'ur' ? `${formatted} روپے` : `Rs. ${formatted}`;
}
