import { cache } from 'react';
import { cookies } from 'next/headers';
import { LOCALE_COOKIE_NAME, normalizeLocale, translations, type Locale } from './translations';

export const getServerLocale = cache(async (): Promise<Locale> => {
  const cookieStore = await cookies();
  return normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
});

export const getServerTranslations = cache(async () => {
  const locale = await getServerLocale();
  return {
    locale,
    isRtl: locale === 'ur',
    t: translations[locale],
  };
});
