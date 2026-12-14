import type { localizeStoreSettings } from '@/lib/i18n/catalogContent';
import type { Translations } from '@/lib/i18n/types';

export type HomeTranslations = Translations;
export type LocalizedStoreSettings = ReturnType<typeof localizeStoreSettings>;
