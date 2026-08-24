import { describe, expect, it, vi } from 'vitest';

vi.mock('payload', () => ({
  getPayload: vi.fn(),
}));

vi.mock('@payload-config', () => ({
  default: {},
}));

import { getPayload } from 'payload';

import { suggestParts } from '../src/search/suggest';

describe('suggestParts', () => {
  function mockPayload(slugs: string[], docs: Record<string, unknown>[]) {
    vi.mocked(getPayload).mockResolvedValue({
      db: {
        pool: {
          query: vi.fn().mockResolvedValue({ rows: slugs.map((slug) => ({ slug })) }),
        },
      },
      find: vi.fn().mockResolvedValue({ docs }),
    } as unknown as Awaited<ReturnType<typeof getPayload>>);
  }

  it('returns empty array for queries shorter than 2 characters', async () => {
    mockPayload([], []);
    expect(await suggestParts('μ', 5)).toEqual([]);
    expect(getPayload).not.toHaveBeenCalled();
  });

  it('ranks alias matches above name matches', async () => {
    mockPayload(
      ['mpouzi', 'mpotilia'],
      [
        {
          slug: 'mpotilia',
          name_el: 'Μπουκάλα',
          summary_el: 'Άλλο',
          aliases_el: [],
          keywords_el: [],
        },
        {
          slug: 'mpouzi',
          name_el: 'Μπουζί',
          summary_el: 'Σπίθα',
          aliases_el: ['μπουζί'],
          keywords_el: [],
        },
      ],
    );

    const suggestions = await suggestParts('μπουζι', 5);
    expect(suggestions.map((s) => s.slug)).toEqual(['mpouzi', 'mpotilia']);
  });

  it('respects the limit', async () => {
    mockPayload(
      ['a', 'b', 'c', 'd', 'e', 'f'],
      [
        { slug: 'a', name_el: 'A', summary_el: 'x', aliases_el: [], keywords_el: [] },
        { slug: 'b', name_el: 'B', summary_el: 'x', aliases_el: [], keywords_el: [] },
        { slug: 'c', name_el: 'C', summary_el: 'x', aliases_el: [], keywords_el: [] },
        { slug: 'd', name_el: 'D', summary_el: 'x', aliases_el: [], keywords_el: [] },
        { slug: 'e', name_el: 'E', summary_el: 'x', aliases_el: [], keywords_el: [] },
        { slug: 'f', name_el: 'F', summary_el: 'x', aliases_el: [], keywords_el: [] },
      ],
    );

    const suggestions = await suggestParts('μπουζι', 5);
    expect(suggestions).toHaveLength(5);
  });
});
