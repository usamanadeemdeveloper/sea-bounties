import type { Metadata } from 'next';
import { formatPkr } from '@/lib/formatters/currency';
import type { CatchDetailItem } from '../types/catchDetail.types';

export function buildCatchMetadata(item: CatchDetailItem | null): Metadata {
  if (!item) {
    return { title: 'Catch Not Found' };
  }

  return {
    title: `${item.species.name} (${item.species.localName}) — Fresh Catch Karachi`,
    description: `${item.species.description} Order online at ${formatPkr(item.pricePerKgPkr)}/kg with chilled Karachi delivery.`,
  };
}
