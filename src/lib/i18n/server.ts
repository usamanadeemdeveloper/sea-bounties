import { cookies } from 'next/headers';
import { LOCALE_COOKIE_NAME, normalizeLocale, translations, type Locale } from './translations';

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  return normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
}

export async function getServerTranslations() {
  const locale = await getServerLocale();
  return {
    locale,
    isRtl: locale === 'ur',
    t: translations[locale],
  };
}
