import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';

vi.mock('payload', () => ({
  getPayload: vi.fn(),
}));

vi.mock('@/payload.config', () => ({
  default: {},
}));

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

import { getPayload } from 'payload';
import { GET } from '@/app/api/alias-redirect/[alias]/route';
import { POST } from '@/app/api/reports/route';

let ipCounter = 0;

function jsonRequest(body: unknown, ip = `203.0.113.${++ipCounter}`) {
  return new Request('http://localhost:3000/api/reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'cf-connecting-ip': ip },
    body: JSON.stringify(body),
  });
}

describe('POST /api/reports', () => {
  it('creates a report and returns 201', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [{ id: 1 }] });
    const create = vi.fn().mockResolvedValue({ id: 7 });
    vi.mocked(getPayload).mockResolvedValue({ find, create } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    const response = await POST(
      jsonRequest({ partSlug: 'mpouzi', issueTypes: ['name'], pageUrl: '/parts/mpouzi' }),
    );

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });
    expect(create).toHaveBeenCalledWith({
      collection: 'content_reports',
      data: expect.objectContaining({
        part: 1,
        issue_types: ['name'],
        status: 'new',
      }),
    });
  });

  it('returns 400 for invalid input without touching the database', async () => {
    const find = vi.fn();
    vi.mocked(getPayload).mockResolvedValue({ find } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    const response = await POST(jsonRequest({ partSlug: 'mpouzi', issueTypes: [] }));

    expect(response.status).toBe(400);
    expect(find).not.toHaveBeenCalled();
  });

  it('stores a keyed hash of the client IP, not the IP itself', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [{ id: 1 }] });
    const create = vi.fn().mockResolvedValue({ id: 7 });
    vi.mocked(getPayload).mockResolvedValue({ find, create } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    await POST(jsonRequest({ partSlug: 'mpouzi', issueTypes: ['name'] }, '198.51.100.7'));

    const hash = create.mock.calls[0][0].data.reporter_ip_hash as string;
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toBe(createHash('sha256').update('198.51.100.7').digest('hex'));
  });

  it('returns 429 after too many reports from one IP', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [{ id: 1 }] });
    const create = vi.fn().mockResolvedValue({ id: 7 });
    vi.mocked(getPayload).mockResolvedValue({ find, create } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const response = await POST(
        jsonRequest({ partSlug: 'mpouzi', issueTypes: ['name'] }, '192.0.2.99'),
      );
      statuses.push(response.status);
    }

    expect(statuses).toEqual([201, 201, 201, 201, 201, 429]);
    expect(create).toHaveBeenCalledTimes(5);
  });

  it('returns 404 when the part does not exist', async () => {
    const find = vi.fn().mockResolvedValue({ docs: [] });
    vi.mocked(getPayload).mockResolvedValue({ find } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    const response = await POST(jsonRequest({ partSlug: 'nope', issueTypes: ['name'] }));

    expect(response.status).toBe(404);
  });
});

describe('GET /ο/[alias]', () => {
  const docs = [
    { slug: 'mpouzi', aliases_el: ['μπουζί'] },
    { slug: 'diskos-frenou', aliases_el: ['δίσκος'] },
    { slug: 'diskos-symplekti', aliases_el: ['δίσκος'] },
  ];

  function aliasRequest(alias: string) {
    return new Request(`http://localhost:3000/%CE%BF/${encodeURIComponent(alias)}`);
  }

  it('307-redirects a unique alias to the part page', async () => {
    const find = vi.fn().mockResolvedValue({ docs });
    vi.mocked(getPayload).mockResolvedValue({ find } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    const response = await GET(aliasRequest('μπουζί'), {
      params: Promise.resolve({ alias: 'μπουζί' }),
    });

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost:3000/parts/mpouzi');
  });

  it('307-redirects an ambiguous alias to search', async () => {
    const find = vi.fn().mockResolvedValue({ docs });
    vi.mocked(getPayload).mockResolvedValue({ find } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    const response = await GET(aliasRequest('δίσκος'), {
      params: Promise.resolve({ alias: 'δίσκος' }),
    });

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toContain('/search?q=');
  });

  it('calls notFound for an unknown alias', async () => {
    const find = vi.fn().mockResolvedValue({ docs });
    vi.mocked(getPayload).mockResolvedValue({ find } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    await expect(
      GET(aliasRequest('zzz'), { params: Promise.resolve({ alias: 'zzz' }) }),
    ).rejects.toThrow('NOT_FOUND');
  });
});
