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

function jsonRequest(body: unknown) {
  return new Request('http://localhost:3000/api/reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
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

  it('301-redirects a unique alias to the part page', async () => {
    const find = vi.fn().mockResolvedValue({ docs });
    vi.mocked(getPayload).mockResolvedValue({ find } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    const response = await GET(aliasRequest('μπουζί'), {
      params: Promise.resolve({ alias: 'μπουζί' }),
    });

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('http://localhost:3000/parts/mpouzi');
  });

  it('301-redirects an ambiguous alias to search', async () => {
    const find = vi.fn().mockResolvedValue({ docs });
    vi.mocked(getPayload).mockResolvedValue({ find } as unknown as Awaited<
      ReturnType<typeof getPayload>
    >);

    const response = await GET(aliasRequest('δίσκος'), {
      params: Promise.resolve({ alias: 'δίσκος' }),
    });

    expect(response.status).toBe(301);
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
