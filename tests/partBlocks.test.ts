import { describe, expect, test } from 'vitest';
import { buildPartSections } from '../src/shared/partBlocks';

const content = (text: string) => ({ root: { type: 'root', text } });

describe('buildPartSections', () => {
  test('merges whatIs + whatItDoes into one section, in order, regardless of input order', () => {
    const sections = buildPartSections([
      { blockType: 'whenYouHear', content: content('hear') },
      { blockType: 'whatItDoes', content: content('does') },
      { blockType: 'whatIs', content: content('is') },
      { blockType: 'where', content: content('where') },
    ]);
    expect(sections.map((s) => s.slug)).toEqual(['overview', 'where', 'whenYouHear']);
    expect(sections[0].label).toBe('Τι είναι και τι κάνει');
    expect(sections[0].contents).toEqual([content('is'), content('does')]);
  });

  test('keeps the combined section when only one half exists', () => {
    const sections = buildPartSections([
      { blockType: 'whatIs', content: null },
      { blockType: 'whatItDoes', content: content('does') },
    ]);
    expect(sections).toEqual([
      { slug: 'overview', label: 'Τι είναι και τι κάνει', contents: [content('does')] },
    ]);
  });

  test('skips sections with no content', () => {
    const sections = buildPartSections([{ blockType: 'where', content: content('where') }]);
    expect(sections.map((s) => s.slug)).toEqual(['where']);
    expect(sections[0].label).toBe('Πού βρίσκεται');
  });
});
