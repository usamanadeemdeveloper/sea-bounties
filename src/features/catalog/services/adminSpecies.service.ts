import {
  insertSpeciesWithCuts,
  resolveSpeciesCategorySlug,
  updateSpeciesWithCuts,
} from '@/features/catalog/repositories/adminCatalog.repository';
import type { LocaleTranslationsMap } from '@/features/catalog/types/catalog.types';
import { translateCatalogEntry } from '@/lib/i18n/translateCatalogEntry';

export async function createAdminSpecies(
  data: {
    name: string;
    localName: string;
    slug: string;
    categoryId: string;
    originWaters: string;
    tasteProfile: string;
    description: string;
    imageUrl: string;
    cutOptionIds: string[];
  },
  manualTranslations: LocaleTranslationsMap
) {
  const [translations, categorySlug] = await Promise.all([
    translateCatalogEntry({
      entityType: 'fish species',
      fields: {
        name: data.name,
        localName: data.localName,
        originWaters: data.originWaters,
        tasteProfile: data.tasteProfile,
        description: data.description,
      },
      manualTranslations,
    }),
    resolveSpeciesCategorySlug(data.categoryId),
  ]);

  await insertSpeciesWithCuts(
    {
      name: data.name,
      local_name: data.localName,
      category_id: data.categoryId,
      origin_waters: data.originWaters,
      taste_profile: data.tasteProfile,
      description: data.description,
      image_url: data.imageUrl,
      slug: data.slug,
      category: categorySlug,
      is_featured: true,
      translations,
    },
    data.cutOptionIds
  );

  return { message: `Species "${data.name}" created with Urdu & Roman translations.` };
}

export async function updateAdminSpecies(
  data: {
    speciesId: string;
    name: string;
    localName: string;
    categoryId: string;
    originWaters: string;
    tasteProfile: string;
    description: string;
    imageUrl: string;
    cutOptionIds: string[];
  },
  manualTranslations: LocaleTranslationsMap
) {
  const [translations, categorySlug] = await Promise.all([
    translateCatalogEntry({
      entityType: 'fish species',
      fields: {
        name: data.name,
        localName: data.localName,
        originWaters: data.originWaters,
        tasteProfile: data.tasteProfile,
        description: data.description,
      },
      manualTranslations,
    }),
    resolveSpeciesCategorySlug(data.categoryId),
  ]);

  await updateSpeciesWithCuts(
    data.speciesId,
    {
      name: data.name,
      local_name: data.localName,
      category_id: data.categoryId,
      origin_waters: data.originWaters,
      taste_profile: data.tasteProfile,
      description: data.description,
      image_url: data.imageUrl,
      category: categorySlug,
      translations,
    },
    data.cutOptionIds
  );

  return { message: `Saved "${data.name}".` };
}
