import Link from 'next/link';
import { Anchor, Clock, ShieldCheck, Snowflake, Sparkles, Truck } from 'lucide-react';
import {
  getActiveCatchBatches,
  getActiveCategories,
  getActiveDeliveryZones,
  getStoreSettings,
} from '@/features/catalog/repositories/catalog.repository';
import { CategorizedCatchSection } from '@/features/catalog/components/CategorizedCatchSection';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  formatPkrLocalized,
  localizeDeliveryZone,
  localizeStoreSettings,
} from '@/lib/i18n/catalogContent';
import { buildLocalBusinessJsonLd } from '@/lib/seo/structuredData';
import { getSiteUrl } from '@/lib/config/site';
import { getServerTranslations } from '@/lib/i18n/server';

export default async function HomePage() {
  const [batches, categories, zones, rawSettings, { locale, t }] = await Promise.all([
    getActiveCatchBatches(),
    getActiveCategories(),
    getActiveDeliveryZones(),
    getStoreSettings(),
    getServerTranslations(),
  ]);

  const settings = localizeStoreSettings(rawSettings, locale);
  const localizedZones = zones.map((zone) => localizeDeliveryZone(zone, locale));
  const jsonLd = buildLocalBusinessJsonLd(getSiteUrl());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      {(!settings.isStoreOpen || settings.harborNotice) && (
        <div className="border-b border-coral-500/30 bg-coral-500/10 px-4 py-2.5 text-center text-xs font-semibold text-coral-600 sm:text-sm">
          {!settings.isStoreOpen ? t.home.storeClosedBanner : settings.harborNotice}
        </div>
      )}

      {/* Split Editorial Coastal Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-ocean-950 via-ocean-900 to-ocean-800 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-ocean-100 ring-1 ring-white/15 backdrop-blur-sm">
              <Anchor className="h-3.5 w-3.5 text-ocean-500" />
              {settings.heroBadgeText}
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-tightpnpm typecheck && pnpm lint && pnpm build
">
              {t.home.heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ocean-100/85 sm:text-base">
              {t.home.heroSubtitle}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="#todays-catch"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-coral-500 px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-coral-600"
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
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-ocean-100/70">
                    {t.home.liveHarborPulse}
                  </p>
                  <p className="mt-0.5 text-base font-extrabold text-white">
                    {batches.length} {t.home.freshLandingsAvailable}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-bold text-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  {settings.isStoreOpen ? t.home.open : t.home.paused}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-ocean-950/40 p-3">
                  <Clock className="h-4 w-4 text-ocean-500" />
                  <p className="mt-1.5 font-bold text-white">{t.home.boatsTitle}</p>
                  <p className="mt-0.5 text-ocean-100/70">{t.home.boatsSub}</p>
                </div>
                <div className="rounded-xl bg-ocean-950/40 p-3">
                  <Snowflake className="h-4 w-4 text-ocean-500" />
                  <p className="mt-1.5 font-bold text-white">{t.home.coldChainTitle}</p>
                  <p className="mt-0.5 text-ocean-100/70">{t.home.coldChainSub}</p>
                </div>
                <div className="rounded-xl bg-ocean-950/40 p-3">
                  <Sparkles className="h-4 w-4 text-ocean-500" />
                  <p className="mt-1.5 font-bold text-white">{t.home.customCutsTitle}</p>
                  <p className="mt-0.5 text-ocean-100/70">{t.home.customCutsSub}</p>
                </div>
                <div className="rounded-xl bg-ocean-950/40 p-3">
                  <ShieldCheck className="h-4 w-4 text-ocean-500" />
                  <p className="mt-1.5 font-bold text-white">{t.home.sameDayTitle}</p>
                  <p className="mt-0.5 text-ocean-100/70">
                    {localizedZones.length} {t.home.karachiZonesSuffix}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Catch */}
      <section id="todays-catch" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ocean-600">
              {t.home.liveMorningInventory}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-ocean-950 sm:text-3xl">
              {t.home.todaysFreshCatch}
            </h2>
          </div>
          <p className="text-sm text-ocean-900/70">{t.home.todaysCatchSub}</p>
        </div>

        <CategorizedCatchSection batches={batches} categories={categories} />
      </section>

      {/* Boat-to-Door Process */}
      <section id="how-it-works" className="border-y border-sand-200 bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-ocean-600">
              {t.home.ourPromise}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-ocean-950 sm:text-3xl">
              {t.home.boatToDoorTitle}
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <Card className="rounded-2xl border border-sand-200 bg-sand-50/70 shadow-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-900 text-white">
                    <Anchor className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-extrabold text-ocean-900/35">01</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-ocean-950">{t.home.step1Title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ocean-900/75">
                  {t.home.step1Desc}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-sand-200 bg-sand-50/70 shadow-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-900 text-white">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-extrabold text-ocean-900/35">02</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-ocean-950">{t.home.step2Title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ocean-900/75">
                  {t.home.step2Desc}
                </p>
              </CardContent>
            </Card>

            <Card className="rounded-2xl border border-sand-200 bg-sand-50/70 shadow-none">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-900 text-white">
                    <Snowflake className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-extrabold text-ocean-900/35">03</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-ocean-950">{t.home.step3Title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ocean-900/75">
                  {t.home.step3Desc}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Delivery Zones */}
      <section id="delivery-zones" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ocean-100 text-ocean-900">
            <Truck className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-ocean-950 sm:text-2xl">
              {t.home.zonesTitle}
            </h2>
            <p className="text-xs text-ocean-900/70 sm:text-sm">{t.home.zonesSub}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {localizedZones.map((zone) => (
            <Card
              key={zone.id}
              className="rounded-2xl border border-sand-200 bg-white shadow-sm"
            >
              <CardContent className="flex h-full flex-col justify-between p-4 sm:p-5">
                <div>
                  <p className="text-sm font-bold text-ocean-950">{zone.name}</p>
                  <p className="mt-1 text-xs font-medium text-ocean-600">
                    {zone.estimatedWindow}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sand-100 pt-3 text-xs">
                  <span className="font-semibold text-ocean-900">
                    {t.home.feeLabel}: {formatPkrLocalized(zone.feePkr, locale)}
                  </span>
                  {zone.freeAbovePkr && (
                    <Badge variant="ocean">
                      {t.home.freeAbovePrefix} {formatPkrLocalized(zone.freeAbovePkr, locale)}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
