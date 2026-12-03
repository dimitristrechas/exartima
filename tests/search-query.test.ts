import type { Payload } from 'payload';
import { describe, expect, it, vi } from 'vitest';

import { escapeLike, findMatchingSlugs } from '@/search/query';

describe('escapeLike', () => {
  it('escapes LIKE wildcards and the escape char', () => {
    expect(escapeLike('50%_off\\')).toBe('50\\%\\_off\\\\');
  });

  it('leaves ordinary text alone', () => {
    expect(escapeLike('μπουζι')).toBe('μπουζι');
  });
});

describe('findMatchingSlugs', () => {
  it('passes an escaped pattern and returns slugs', async () => {
    const query = vi.fn().mockResolvedValue({ rows: [{ slug: 'mpouzi' }] });
    const payload = { db: { pool: { query } } } as unknown as Payload;

    const slugs = await findMatchingSlugs(payload, '%');

    expect(slugs).toEqual(['mpouzi']);
    const [sql, values] = query.mock.calls[0];
    expect(sql).toContain("ESCAPE '\\'");
    expect(values[0]).toBe('%\\%%');
  });
});
