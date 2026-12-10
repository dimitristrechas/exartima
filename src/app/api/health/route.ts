import { getPayload } from 'payload';

import config from '@/payload.config';
import { POSTGRES_MAJOR, postgresMajor } from '@/shared/postgres';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const payload = await getPayload({ config });
    const result = await payload.db.pool.query<{ server_version_num: string }>(
      'SHOW server_version_num',
    );
    const major = postgresMajor(result.rows[0]?.server_version_num ?? 0);
    if (major !== POSTGRES_MAJOR) {
      console.error(`Postgres major ${major} does not match expected ${POSTGRES_MAJOR}`);
      return Response.json(
        { status: 'error', reason: 'postgres_version_mismatch' },
        { status: 503 },
      );
    }
    return Response.json({ status: 'ok' });
  } catch {
    return Response.json({ status: 'error' }, { status: 503 });
  }
}
