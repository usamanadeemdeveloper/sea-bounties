'use client';

import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartItem } from '../types/cart.types';
import { calculateCatchLinePricePkr } from '@/features/catalog/services/pricing.service';
import {
  formatPkrLocalized,
  formatWeightLocalized,
  localizeSpeciesName,
} from '@/lib/i18n/catalogContent';
import { useLocale } from '@/lib/i18n/LocaleContext';
import { Button } from '@/components/ui/Button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface CartItemRowProps {
  item: CartItem;
  onUpdateWeight: (batchId: string, cutOptionId: string, nextGrams: number) => void;
  onRemove: (batchId: string, cutOptionId: string) => void;
}

export function CartItemRow({ item, onUpdateWeight, onRemove }: CartItemRowProps) {
  const { locale } = useLocale();
  const displayName = localizeSpeciesName(item.speciesSlug, item.speciesName, locale);
  const lineTotal = calculateCatchLinePricePkr(
    item.pricePerKgPkr,
    item.cutFeePerKgPkr,
    item.weightGrams
  );

  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border border-sand-200 bg-sand-50/70 p-3.5">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ocean-950">{displayName}</p>
        <p className="mt-0.5 text-xs text-ocean-900/70">{item.cutLabel}</p>
        <div className="mt-2.5 flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  aria-label="Decrease weight by 250g"
                  onClick={() =>
                    onUpdateWeight(item.batchId, item.cutOptionId, item.weightGrams - 250)
                  }
                >
                  <Minus className="h-3 w-3" />
                </Button>
              }
            />
            <TooltipContent>Decrease 250g</TooltipContent>
          </Tooltip>
          <span className="min-w-[3.5rem] text-center text-xs font-bold text-ocean-950">
            {formatWeightLocalized(item.weightGrams, locale)}
          </span>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="icon-xs"
                  aria-label="Increase weight by 250g"
                  onClick={() =>
                    onUpdateWeight(item.batchId, item.cutOptionId, item.weightGrams + 250)
                  }
                  disabled={item.weightGrams + 250 > item.maxAvailableGrams}
                >
                  <Plus className="h-3 w-3" />
                </Button>
              }
            />
            <TooltipContent>Increase 250g</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex flex-col items-end justify-between gap-3">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`Remove ${displayName}`}
                onClick={() => onRemove(item.batchId, item.cutOptionId)}
                className="text-ocean-900/45 hover:text-coral-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            }
          />
          <TooltipContent>Remove item</TooltipContent>
        </Tooltip>
        <p className="text-sm font-extrabold text-ocean-950">
          {formatPkrLocalized(lineTotal, locale)}
        </p>
      </div>
    </div>
  );
}
