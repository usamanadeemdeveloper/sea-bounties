import type { HomeTranslations, LocalizedStoreSettings } from '../types/home.types';

interface StoreStatusBannerProps {
  settings: LocalizedStoreSettings;
  t: HomeTranslations;
}

export function StoreStatusBanner({ settings, t }: StoreStatusBannerProps) {
  if (settings.isStoreOpen && !settings.harborNotice) {
    return null;
  }

  return (
    <div className="border-b border-coral-500/30 bg-coral-500/10 px-4 py-2.5 text-center text-xs font-semibold text-coral-600 sm:text-sm">
      {!settings.isStoreOpen ? t.home.storeClosedBanner : settings.harborNotice}
    </div>
  );
}
