import config from '@payload-config';
import { getPayload } from 'payload';

import { normalizeGreek } from '../shared/normalizeGreek';
import { findMatchingSlugs } from './query';
import { classifyTier, compareRanked, hasExactAlias } from './ranking';

export type Suggestion = {
  slug: string;
  name: string;
};

type PartDoc = {
  slug: string;
  name_el: string;
  summary_el: string;
  aliases_el?: string[] | null;
  keywords_el?: string[] | null;
};

export async function suggestParts(query: string, limit = 5): Promise<Suggestion[]> {
  const normQuery = normalizeGreek(query);
  if (normQuery.length < 2) {
    return [];
  }

  const payload = await getPayload({ config });
  const matchedSlugs = await findMatchingSlugs(payload, normQuery);

  if (matchedSlugs.length === 0) {
    return [];
  }

  const partsResult = await payload.find({
    collection: 'parts',
    where: {
      _status: { equals: 'published' },
      slug: { in: matchedSlugs },
    },
    depth: 0,
    limit: matchedSlugs.length,
  });

  const ranked = partsResult.docs
    .map((doc) => {
      const part = doc as unknown as PartDoc;
      return {
        slug: part.slug,
        name: part.name_el,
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
    })
    .sort(compareRanked);

  return ranked.slice(0, limit).map(({ slug, name }) => ({ slug, name }));
}
