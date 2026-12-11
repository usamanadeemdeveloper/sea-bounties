import type { CatchBatchItem } from '@/features/catalog/types/catalog.types';

export function buildLocalBusinessJsonLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: 'Sea Bounties Karachi',
    description:
      'Daily boat-to-door fresh catch seafood in Karachi, Pakistan. Wild-caught Arabian Sea fish cleaned, cut to order, and delivered chilled.',
    url: siteUrl,
    areaServed: {
      '@type': 'City',
      name: 'Karachi',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Karachi',
      addressRegion: 'Sindh',
      addressCountry: 'PK',
    },
    priceRange: 'PKR',
  };
}

export function buildProductJsonLd(item: CatchBatchItem, siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: item.species.name,
    description: item.species.description,
    image: item.species.imageUrl ? [`${siteUrl}${item.species.imageUrl}`] : undefined,
    sku: item.batchId,
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/catch/${item.species.slug}`,
      priceCurrency: 'PKR',
      price: item.pricePerKgPkr,
      availability:
        item.remainingGrams > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };
}
