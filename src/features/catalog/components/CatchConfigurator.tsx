'use client';

import { Check, ShoppingBag } from 'lucide-react';
import type { CatchBatchItem } from '../types/catalog.types';
import { useCatchConfigurator } from '../hooks/useCatchConfigurator';
import {
  formatPkrLocalized,
  formatWeightLocalized,
  localizeCutOption,
} from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';

interface CatchConfiguratorProps {
  item: CatchBatchItem;
}

export function CatchConfigurator({ item }: CatchConfiguratorProps) {
  const { locale, t } = useLocale();
  const {
    weightPresets,
    selectedWeightGrams,
    setSelectedWeightGrams,
    selectedCut,
    handleSelectCut,
    linePricePkr,
    isOutOfStock,
    justAdded,
    handleAddToCart,
  } = useCatchConfigurator(item);

  return (
    <Card className="rounded-2xl border border-sand-200 bg-white shadow-sm">
      <CardContent className="space-y-6 p-5 sm:p-6">
        <div className="space-y-2.5">
          <Label className="text-sm font-bold text-ocean-950">{t.catalog.chooseWeight}</Label>
          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {weightPresets.map((grams) => {
              const active = grams === selectedWeightGrams;
              return (
                <Button
                  key={grams}
                  type="button"
                  variant={active ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedWeightGrams(grams)}
                  className="h-10 rounded-xl px-4 text-sm font-semibold"
                >
                  {formatWeightLocalized(grams, locale)}
                </Button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <Label className="text-sm font-bold text-ocean-950">
            {t.catalog.cleaningAndCut}
          </Label>
          <div className="grid gap-2.5">
            {item.allowedCuts.map((rawCut) => {
              const cut = localizeCutOption(rawCut, locale);
              const active = cut.id === selectedCut?.id;
              return (
                <button
                  key={cut.id}
                  type="button"
                  onClick={() => handleSelectCut(cut.id)}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-start transition-all ${
                    active
                      ? 'border-ocean-800 bg-ocean-50 ring-1 ring-ocean-800/20'
                      : 'border-sand-200 bg-white hover:border-ocean-500/50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ocean-950">{cut.label}</p>
                    <p className="mt-0.5 text-xs text-ocean-900/70">{cut.description}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-white px-2 py-1 text-xs font-bold text-ocean-800 ring-1 ring-sand-200">
                    {cut.feePerKgPkr === 0
                      ? t.catalog.free
                      : `+${formatPkrLocalized(cut.feePerKgPkr, locale)} ${t.catalog.perKg}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <Separator className="bg-sand-100" />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-ocean-900/65">
              {t.catalog.totalFor} {formatWeightLocalized(selectedWeightGrams, locale)}
            </p>
            <p className="text-2xl font-extrabold text-ocean-950">
              {formatPkrLocalized(linePricePkr, locale)}
            </p>
          </div>

          <Button
            type="button"
            size="lg"
            variant={justAdded ? 'secondary' : 'primary'}
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="w-full sm:w-auto"
          >
            {justAdded ? (
              <>
                <Check className="h-5 w-5" />
                {t.catalog.addedToBasket}
              </>
            ) : (
              <>
                <ShoppingBag className="h-5 w-5" />
                {isOutOfStock ? t.catalog.soldOut : t.catalog.addToBasket}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
