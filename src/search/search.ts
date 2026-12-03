import config from '@payload-config';
import { getPayload } from 'payload';
import { type Domain, isDomain } from '../shared/domains';
import { normalizeGreek } from '../shared/normalizeGreek';
import { findMatchingSlugs } from './query';
import { classifyTier, compareRanked, hasExactAlias, type SearchTier } from './ranking';

export type { SearchTier };

export type SearchResult = {
  id: number | string;
  slug: string;
  name: string;
  summary: string;
  aliases: string[];
  keywords: string[];
  categoryNames: string[];
  domains: Domain[];
  tier: SearchTier;
  exactAlias: boolean;
};

type PartDoc = {
  id: number | string;
  slug: string;
  name_el: string;
  summary_el: string;
  aliases_el?: string[];
  keywords_el?: string[];
  domains?: Domain[];
  categories?: Array<number | string>;
  body?: Array<{
    blockType?: string;
    content?: Record<string, unknown>;
  }>;
};

function buildCategoryMap(categories: { id: number | string; name_el?: string }[]) {
  const map = new Map<string, string>();
  for (const category of categories) {
    map.set(String(category.id), typeof category.name_el === 'string' ? category.name_el : '');
  }
  return map;
}

export async function searchParts(query: string) {
  const normQuery = normalizeGreek(query);
  if (!normQuery) {
    return { query, direct: [] as SearchResult[], related: [] as SearchResult[] };
  }

  const payload = await getPayload({ config });
  const matchedSlugs = await findMatchingSlugs(payload, normQuery);

  if (matchedSlugs.length === 0) {
    return { query, direct: [] as SearchResult[], related: [] as SearchResult[] };
  }
  const [partsResult, categoriesResult] = await Promise.all([
    payload.find({
      collection: 'parts',
      where: {
        _status: { equals: 'published' },
        slug: { in: matchedSlugs },
      },
      depth: 0,
      limit: matchedSlugs.length,
    }),
    payload.find({
      collection: 'categories',
      depth: 0,
      limit: 100,
    }),
  ]);

  const categoryMap = buildCategoryMap(categoriesResult.docs);
  const results = partsResult.docs.map((doc): SearchResult => {
    const part = doc as unknown as PartDoc;
    const categoryIds = Array.isArray(part.categories)
      ? part.categories.map((id) => String(id))
      : [];

    return {
      id: part.id,
      slug: part.slug,
      name: part.name_el,
      summary: part.summary_el,
      aliases: part.aliases_el ?? [],
      keywords: part.keywords_el ?? [],
      categoryNames: categoryIds.map((id) => categoryMap.get(id) ?? '').filter(Boolean),
      domains: Array.isArray(part.domains) ? part.domains.filter(isDomain) : [],
      tier: classifyTier(
        {
          name_el: part.name_el,
          summary_el: part.summary_el,
          aliases_el: part.aliases_el ?? [],
          keywords_el: part.keywords_el ?? [],
        },
        normQuery,
      ),
      exactAlias: hasExactAlias(part.aliases_el, normQuery),
    };
  });

  results.sort(compareRanked);
  const direct = results.filter((r) => r.tier === 'alias');
  const related = results.filter((r) => r.tier !== 'alias');

  return { query, direct, related };
}
