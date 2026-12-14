import type { localizeHarborSource, localizeSpecies } from '@/lib/i18n/catalogContent';
import type { CatchBatchItem } from './catalog.types';

export type CatchDetailItem = CatchBatchItem;
export type LocalizedSpecies = ReturnType<typeof localizeSpecies>;
export type LocalizedHarborSource = ReturnType<typeof localizeHarborSource>;
