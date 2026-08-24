import { describe, expect, it, vi } from 'vitest';

vi.mock('@/search/suggest', () => ({
  suggestParts: vi.fn(),
}));

import { GET } from '../src/app/api/search-suggestions/route';
import { suggestParts } from '../src/search/suggest';

describe('/api/search-suggestions', () => {
  it('returns empty suggestions for queries shorter than 2 characters', async () => {
    const request = new Request('http://localhost:3000/api/search-suggestions?q=a');
    const response = await GET(request);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ suggestions: [] });
    expect(suggestParts).not.toHaveBeenCalled();
  });

  it('returns suggestions from the suggest helper', async () => {
    vi.mocked(suggestParts).mockResolvedValue([
      { slug: 'mpouzi', name: 'Μπουζί' },
      { slug: 'takakia-frenon', name: 'Τακάκια φρένων' },
    ]);

    const request = new Request('http://localhost:3000/api/search-suggestions?q=μπουζ');
    const response = await GET(request);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      suggestions: [
        { slug: 'mpouzi', name: 'Μπουζί' },
        { slug: 'takakia-frenon', name: 'Τακάκια φρένων' },
      ],
    });
    expect(suggestParts).toHaveBeenCalledWith('μπουζ', 5);
  });
});
