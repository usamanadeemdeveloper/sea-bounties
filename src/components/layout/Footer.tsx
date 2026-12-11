'use client';

import Link from 'next/link';
import { Anchor } from 'lucide-react';
import { useLocale } from '@/lib/i18n/LocaleContext';

export function Footer() {
  const { t } = useLocale();

  return (
    <footer className="border-t border-sand-200 bg-ocean-950 text-ocean-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3 sm:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ocean-800 text-white">
              <Anchor className="h-4 w-4" />
            </span>
            <span className="text-base font-extrabold text-white">{t.brandFull}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ocean-100/75">{t.footer.about}</p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-ocean-100/60">
            {t.footer.storefront}
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm text-ocean-100/80">
            <li>
              <Link href="/#todays-catch" className="transition-colors hover:text-white">
                {t.footer.todaysFreshCatch}
              </Link>
            </li>
            <li>
              <Link href="/#how-it-works" className="transition-colors hover:text-white">
                {t.footer.boatToDoorProcess}
              </Link>
            </li>
            <li>
              <Link href="/#delivery-zones" className="transition-colors hover:text-white">
                {t.footer.karachiDeliveryZones}
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="transition-colors hover:text-white">
                {t.footer.checkout}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-ocean-100/60">
            {t.footer.harborDispatch}
          </h3>
          <div className="mt-3 space-y-1.5 text-sm text-ocean-100/80">
            <p>{t.footer.morningBoats}</p>
            <p>{t.footer.morningVan}</p>
            <p>{t.footer.eveningVan}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
