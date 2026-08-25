import { describe, expect, test } from 'vitest';
import { CATEGORY_ICON_SLUGS, hasCategoryIcon } from '@/shared/categoryIcons';

describe('category icons', () => {
  test('seed categories have icon mappings', () => {
    const seedSlugs = ['frena', 'anaptixi', 'symplektis', 'yalokatharistires', 'anarsi'];
    for (const slug of seedSlugs) {
      expect(hasCategoryIcon(slug)).toBe(true);
    }
  });

  test('unknown category falls back to neutral icon', () => {
    expect(hasCategoryIcon('unknown')).toBe(false);
    expect(CATEGORY_ICON_SLUGS).not.toContain('unknown');
  });
});
