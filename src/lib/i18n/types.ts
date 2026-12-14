import type { getServerTranslations } from './server';

type ServerTranslations = Awaited<ReturnType<typeof getServerTranslations>>;

export type Translations = ServerTranslations['t'];
export type AppLocale = ServerTranslations['locale'];
