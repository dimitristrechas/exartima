import type { CollectionBeforeChangeHook } from 'payload';
import { describe, expect, it } from 'vitest';

import { Parts } from '@/collections/Parts';

const hook = Parts.hooks?.beforeChange?.[0] as CollectionBeforeChangeHook;

function lexical(text: string) {
  return {
    root: {
      type: 'root',
      children: [{ type: 'paragraph', children: [{ type: 'text', text }] }],
    },
  };
}

const publishedDoc = {
  _status: 'published',
  name_el: 'Μπουζί',
  summary_el: 'Ανάβει το μείγμα',
  aliases_el: ['μπουζάκι'],
  keywords_el: ['σπινθήρας'],
  categories: [1],
  body: [{ blockType: 'whatIs', content: lexical('Μικρό εξάρτημα') }],
};

async function run(data: Record<string, unknown>, originalDoc?: Record<string, unknown>) {
  return (await hook({
    data,
    originalDoc,
    operation: originalDoc ? 'update' : 'create',
  } as unknown as Parameters<CollectionBeforeChangeHook>[0])) as Record<string, unknown>;
}

describe('Parts search_text_el', () => {
  it('keeps the full search text on a partial update', async () => {
    const result = await run({ relatedParts: [2], _status: 'published' }, publishedDoc);
    const text = result.search_text_el as string;
    for (const fragment of ['Μπουζί', 'μπουζάκι', 'σπινθήρας', 'Ανάβει', 'Μικρό εξάρτημα']) {
      expect(text).toContain(fragment);
    }
  });

  it('uses incoming values over the stored document', async () => {
    const result = await run({ aliases_el: ['μπουζοκέφαλο'] }, publishedDoc);
    const text = result.search_text_el as string;
    expect(text).toContain('μπουζοκέφαλο');
    expect(text).not.toContain('μπουζάκι');
  });

  it('builds search text on create', async () => {
    const result = await run({ name_el: 'Τακάκια', summary_el: 'Φρένα', _status: 'draft' });
    expect(result.search_text_el).toBe('Τακάκια Φρένα');
  });
});
