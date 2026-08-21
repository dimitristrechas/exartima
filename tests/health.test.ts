import { describe, expect, it, vi } from 'vitest';

vi.mock('payload', () => ({
  getPayload: vi.fn(),
}));

vi.mock('@/payload.config', () => ({
  default: {},
}));

import { getPayload } from 'payload';

import { GET } from '@/app/api/health/route';

describe('/api/health', () => {
  it('returns 200 ok when the database is reachable', async () => {
    const query = vi.fn().mockResolvedValue(undefined);
    vi.mocked(getPayload).mockResolvedValue({
      db: { pool: { query } },
    } as unknown as Awaited<ReturnType<typeof getPayload>>);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: 'ok' });
    expect(query).toHaveBeenCalledWith('SELECT 1');
  });

  it('returns 503 error when the database query fails', async () => {
    vi.mocked(getPayload).mockRejectedValue(new Error('connection refused'));

    const response = await GET();

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ status: 'error' });
  });
});
