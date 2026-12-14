import { Anchor, Snowflake, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { HomeTranslations } from '../types/home.types';

interface HowItWorksSectionProps {
  t: HomeTranslations;
}

export function HowItWorksSection({ t }: HowItWorksSectionProps) {
  const steps = [
    { number: '01', icon: Anchor, title: t.home.step1Title, desc: t.home.step1Desc },
    { number: '02', icon: Sparkles, title: t.home.step2Title, desc: t.home.step2Desc },
    { number: '03', icon: Snowflake, title: t.home.step3Title, desc: t.home.step3Desc },
  ];

  return (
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
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <Card
                key={step.number}
                className="rounded-2xl border border-sand-200 bg-sand-50/70 shadow-none"
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-900 text-white">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-extrabold text-ocean-900/70">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-bold text-ocean-950">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ocean-900/75">
                    {step.desc}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
