import config from '@payload-config';
import type { MetadataRoute } from 'next';
import { getPayload } from 'payload';

import { getSiteUrl } from '@/shared/siteUrl';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config });

  const [partsResult, categoriesResult] = await Promise.all([
    payload.find({
      collection: 'parts',
      where: {
        _status: { equals: 'published' },
        domains: { contains: 'car' },
      },
      sort: '-publishedAt',
      limit: 1000,
    }),
    payload.find({
      collection: 'categories',
      where: {
        domains: { contains: 'car' },
      },
      sort: 'sort_order',
      limit: 1000,
    }),
  ]);

  const siteUrl = getSiteUrl();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${siteUrl}/categories`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${siteUrl}/disclaimer`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  const partEntries: MetadataRoute.Sitemap = partsResult.docs.map((part) => ({
    url: `${siteUrl}/parts/${part.slug}`,
    lastModified: new Date(part.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categoriesResult.docs.map((category) => ({
    url: `${siteUrl}/categories/${category.slug}`,
    lastModified: new Date(category.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryEntries, ...partEntries];
}
