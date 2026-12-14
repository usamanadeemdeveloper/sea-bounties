import Link from 'next/link';
import { Anchor } from 'lucide-react';
import type { HomeTranslations, LocalizedStoreSettings } from '../types/home.types';
import { HarborPulseCard } from './HarborPulseCard';

interface HeroSectionProps {
  settings: LocalizedStoreSettings;
  t: HomeTranslations;
  batchCount: number;
  zoneCount: number;
}

export function HeroSection({
  settings,
  t,
  batchCount,
  zoneCount,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-linear-to-br from-ocean-950 via-ocean-900 to-ocean-800 text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-ocean-100 ring-1 ring-white/15 backdrop-blur-sm">
            <Anchor className="h-3.5 w-3.5 text-ocean-500" />
            {settings.heroBadgeText}
          </span>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tight">
            {t.home.heroTitle}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-ocean-100/85 sm:text-base">
            {t.home.heroSubtitle}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="#todays-catch"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-coral-600 px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-coral-600/90"
            >
              {t.home.shopTodaysCatch}
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-white/20 bg-white/10 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              {t.home.howHarborWorks}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <HarborPulseCard
            batchCount={batchCount}
            zoneCount={zoneCount}
            isStoreOpen={settings.isStoreOpen}
            t={t}
          />
        </div>
      </div>
    </section>
  );
}
