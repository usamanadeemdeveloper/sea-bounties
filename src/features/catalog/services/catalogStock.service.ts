import { getLiveCatalogStock } from '@/features/catalog/repositories/catalog.repository';
import { DatabaseError } from '@/lib/errors/appError';

export async function fetchLiveCatalogStock() {
  const result = await getLiveCatalogStock();

  if (!result.ok) {
    throw new DatabaseError('Could not load live stock.');
  }

  return {
    stockById: result.stockById,
    isStoreOpen: result.isStoreOpen,
  };
}
