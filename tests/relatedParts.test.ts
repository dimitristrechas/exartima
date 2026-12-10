import { describe, expect, test } from 'vitest';
import { partitionRelated } from '../src/shared/relatedParts';

const part = (slug: string, aliases_el: string[]) => ({ slug, aliases_el });
const slugs = (parts: { slug: string }[]) => parts.map((p) => p.slug);

describe('partitionRelated', () => {
  test('shared alias goes to confusable, the rest stays related', () => {
    const { confusable, related } = partitionRelated(
      ['δίσκος', 'δίσκος συμπλέκτη'],
      [part('diskos-frenou', ['δίσκος', 'δισκόπλακα']), part('volan', ['βολάν'])],
    );
    expect(slugs(confusable)).toEqual(['diskos-frenou']);
    expect(slugs(related)).toEqual(['volan']);
  });

  test('matches aliases diacritic-insensitively', () => {
    const { confusable } = partitionRelated(['δίσκος'], [part('a', ['δισκος'])]);
    expect(slugs(confusable)).toEqual(['a']);
  });

  test('shared head word goes to confusable', () => {
    const { confusable, related } = partitionRelated(
      ['τρόμπα βενζίνης', 'τρόμπα'],
      [part('kyrios', ['τρόμπα φρένων']), part('floter', ['φλοτέρ'])],
    );
    expect(slugs(confusable)).toEqual(['kyrios']);
    expect(slugs(related)).toEqual(['floter']);
  });

  test('a word later in the alias is not a head match', () => {
    const { confusable, related } = partitionRelated(
      ['μπουζί'],
      [part('mpouzokalodia', ['καλώδια μπουζί'])],
    );
    expect(confusable).toEqual([]);
    expect(slugs(related)).toEqual(['mpouzokalodia']);
  });

  test('handles parts without aliases', () => {
    const { confusable, related } = partitionRelated(['μπουζί'], [{ slug: 'x', aliases_el: null }]);
    expect(confusable).toEqual([]);
    expect(slugs(related)).toEqual(['x']);
  });
});
