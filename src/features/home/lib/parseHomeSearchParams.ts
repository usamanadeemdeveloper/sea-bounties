import type { CatchSortOption } from '@/features/catalog/hooks/useCategoryFilter';
import { sanitizeSearchQuery } from '@/lib/security/search';

const VALID_SORTS = new Set<CatchSortOption>([
  'featured',
  'price_asc',
  'price_desc',
  'stock_desc',
]);

export interface RawHomeSearchParams {
  catch?: string;
  category?: string;
  sort?: string;
  zone?: string;
}

export interface ParsedHomeSearchParams {
  catchSearch: string;
  zoneSearch: string;
  category: string;
  sort: CatchSortOption;
}

export function parseHomeSearchParams(
  params: RawHomeSearchParams
): ParsedHomeSearchParams {
  return {
    catchSearch: params.catch ? sanitizeSearchQuery(params.catch) : '',
    zoneSearch: params.zone ? sanitizeSearchQuery(params.zone) : '',
    category: params.category ? sanitizeSearchQuery(params.category) : 'all',
    sort:
      params.sort && VALID_SORTS.has(params.sort as CatchSortOption)
        ? (params.sort as CatchSortOption)
        : 'featured',
  };
}
