import { Clock, ShieldCheck, Snowflake, Sparkles } from 'lucide-react';
import type { HomeTranslations } from '../types/home.types';

interface HarborPulseCardProps {
  batchCount: number;
  zoneCount: number;
  isStoreOpen: boolean;
  t: HomeTranslations;
}

export function HarborPulseCard({
  batchCount,
  zoneCount,
  isStoreOpen,
  t,
}: HarborPulseCardProps) {
  const tiles = [
    { icon: Clock, title: t.home.boatsTitle, subtitle: t.home.boatsSub },
    { icon: Snowflake, title: t.home.coldChainTitle, subtitle: t.home.coldChainSub },
    { icon: Sparkles, title: t.home.customCutsTitle, subtitle: t.home.customCutsSub },
    {
      icon: ShieldCheck,
      title: t.home.sameDayTitle,
      subtitle: `${zoneCount} ${t.home.karachiZonesSuffix}`,
    },
  ];

  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md sm:p-6">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-ocean-100/70">
            {t.home.liveHarborPulse}
          </p>
          <p className="mt-0.5 text-base font-extrabold text-white">
            {batchCount} {t.home.freshLandingsAvailable}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-bold text-emerald-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
          {isStoreOpen ? t.home.open : t.home.paused}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <div key={tile.title} className="rounded-xl bg-ocean-950/40 p-3">
              <Icon className="h-4 w-4 text-ocean-500" />
              <p className="mt-1.5 font-bold text-white">{tile.title}</p>
              <p className="mt-0.5 text-ocean-100/70">{tile.subtitle}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
