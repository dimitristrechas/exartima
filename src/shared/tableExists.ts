import { type MigrateUpArgs, sql } from '@payloadcms/db-postgres';

// Lets schema migrations adopt a DB whose tables were created by dev `push` instead of migrations.
export async function tableExists(db: MigrateUpArgs['db'], table: string): Promise<boolean> {
  const result = (await db.execute(
    sql`SELECT to_regclass(${`public.${table}`}) IS NOT NULL AS "exists"`,
  )) as unknown as { rows: { exists: boolean }[] };
  return Boolean(result.rows[0]?.exists);
}
