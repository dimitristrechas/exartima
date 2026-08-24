import { describe, expect, test } from 'vitest';
import { hasSharedAlias, resolveRelatedTitle } from '../src/shared/relatedParts';

describe('relatedParts section title', () => {
  test('uses disambiguation title when an alias is shared', () => {
    const current = ['δίσκος', 'δισκόπλακα'];
    const related = [{ aliases_el: ['δίσκος', 'δισκόπλακα'] }];
    expect(resolveRelatedTitle(current, related)).toBe('Μην το μπερδέψεις με');
  });

  test('uses disambiguation title with diacritic-insensitive alias match', () => {
    const current = ['δίσκος'];
    const related = [{ aliases_el: ['δισκος'] }];
    expect(resolveRelatedTitle(current, related)).toBe('Μην το μπερδέψεις με');
  });

  test('uses related title when no alias is shared', () => {
    const current = ['μπουζί'];
    const related = [{ aliases_el: ['τακάκια'] }];
    expect(resolveRelatedTitle(current, related)).toBe('Σχετικά εξαρτήματα');
  });

  test('returns false for no shared alias', () => {
    expect(hasSharedAlias(['μπουζί'], [{ aliases_el: ['τακάκια'] }])).toBe(false);
  });

  test('returns true for shared alias', () => {
    expect(hasSharedAlias(['δίσκος'], [{ aliases_el: ['δίσκος'] }])).toBe(true);
  });
});
