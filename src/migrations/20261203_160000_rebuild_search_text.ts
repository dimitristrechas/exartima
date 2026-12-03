import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres';

import { buildSearchText } from '../collections/Parts';

// Data-only: parts seeded before the partial-update fix had an empty search_text_el.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  const count = (await db.execute(sql`SELECT count(*)::int AS n FROM parts`)) as unknown as {
    rows: { n: number }[];
  };
  if (!count.rows[0]?.n) return;

  const parts = await payload.find({
    collection: 'parts',
    limit: 0,
    pagination: false,
    depth: 0,
    req,
  });
  for (const part of parts.docs) {
    const searchText = buildSearchText(part as unknown as Record<string, unknown>);
    await db.execute(sql`UPDATE parts SET search_text_el = ${searchText} WHERE id = ${part.id}`);
  }
  payload.logger.info(`Rebuilt search_text_el for ${parts.docs.length} parts.`);
}

export async function down(_args: MigrateDownArgs): Promise<void> {}
