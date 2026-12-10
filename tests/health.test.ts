import { describe, expect, it, vi } from 'vitest';

vi.mock('payload', () => ({
  getPayload: vi.fn(),
}));

vi.mock('@/payload.config', () => ({
  default: {},
}));

import { getPayload } from 'payload';

import { GET } from '@/app/api/health/route';
import { POSTGRES_MAJOR } from '@/shared/postgres';

function mockServerVersion(serverVersionNum: string) {
  const query = vi.fn().mockResolvedValue({ rows: [{ server_version_num: serverVersionNum }] });
  vi.mocked(getPayload).mockResolvedValue({
    db: { pool: { query } },
  } as unknown as Awaited<ReturnType<typeof getPayload>>);
  return query;
}

describe('/api/health', () => {
  it('returns 200 ok when the database is reachable on the expected major', async () => {
    const query = mockServerVersion(`${POSTGRES_MAJOR}0002`);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
    expect(query).toHaveBeenCalledWith('SHOW server_version_num');
  });

  it('returns 503 when the Postgres major differs', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockServerVersion(`${POSTGRES_MAJOR + 1}0000`);

    const response = await GET();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: 'error', reason: 'postgres_version_mismatch' });
  });

  it('returns 503 error when the database query fails', async () => {
    vi.mocked(getPayload).mockRejectedValue(new Error('connection refused'));

    const response = await GET();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: 'error' });
  });
});
