import type { MetadataRoute } from 'next';
import { getActiveCatchBatches } from '@/features/catalog/repositories/catalog.repository';
import { getSiteUrl } from '@/lib/config/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const batches = await getActiveCatchBatches();

  const catchUrls: MetadataRoute.Sitemap = batches.map((batch) => ({
    url: `${siteUrl}/catch/${batch.species.slug}`,
    lastModified: new Date(batch.catchDate),
    changeFrequency: 'daily',
    priority: 0.9,
  }));

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...catchUrls,
  ];
}
