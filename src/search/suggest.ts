import config from '@payload-config';
import { getPayload } from 'payload';

import { ACCENT_FROM, ACCENT_TO, normalizeGreek } from '../shared/normalizeGreek';
import { classifyTier, tierRank } from './ranking';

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
  const likePattern = `%${normQuery}%`;

  const sql = `
    SELECT slug
    FROM parts
    WHERE _status = 'published'
      AND translate(lower(search_text_el), $2, $3) LIKE $1
  `;

  const db = payload.db as unknown as {
    pool: { query: (text: string, values: unknown[]) => Promise<{ rows: { slug: string }[] }> };
  };
  const dbResult = await db.pool.query(sql, [likePattern, ACCENT_FROM, ACCENT_TO]);
  const matchedSlugs = dbResult.rows.map((row) => row.slug);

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
      };
    })
    .sort((a, b) => tierRank[a.tier] - tierRank[b.tier]);

  return ranked.slice(0, limit).map(({ slug, name }) => ({ slug, name }));
}
