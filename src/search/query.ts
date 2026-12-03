import type { Payload } from 'payload';

import { ACCENT_FROM, ACCENT_TO } from '../shared/normalizeGreek';

const MATCH_SQL = `
  SELECT slug
  FROM parts
  WHERE _status = 'published'
    AND translate(lower(search_text_el), $2, $3) LIKE $1 ESCAPE '\\'
`;

export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

type PoolDb = {
  pool: { query: (text: string, values: unknown[]) => Promise<{ rows: { slug: string }[] }> };
};

export async function findMatchingSlugs(payload: Payload, normQuery: string): Promise<string[]> {
  const db = payload.db as unknown as PoolDb;
  const result = await db.pool.query(MATCH_SQL, [
    `%${escapeLike(normQuery)}%`,
    ACCENT_FROM,
    ACCENT_TO,
  ]);
  return result.rows.map((row) => row.slug);
}
