import { en, type TranslationDictionary } from './locales/en';
import { roman } from './locales/roman';
import { ur } from './locales/ur';

export type Locale = 'en' | 'ur' | 'roman';

export type { TranslationDictionary };

export const LOCALE_COOKIE_NAME = 'sb_locale';

export function normalizeLocale(value?: string | null): Locale {
  if (value === 'ur') return 'ur';
  if (value === 'roman') return 'roman';
  return 'en';
}

export const translations: Record<Locale, TranslationDictionary> = {
  en,
  ur,
  roman,
};
