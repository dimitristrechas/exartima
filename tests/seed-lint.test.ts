import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { CATEGORY_ICON_SLUGS } from '@/shared/categoryIcons';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedDir = path.resolve(__dirname, '..', 'seed');

type CategorySeed = {
  slug: string;
  name_el: string;
  description_el?: string;
  sort_order?: number;
  domains: string[];
};

type PartSeed = {
  slug: string;
  name_el: string;
  summary_el: string;
  domains: string[];
  categorySlugs: string[];
  aliases_el: string[];
  keywords_el?: string[];
  relatedPartSlugs: string[];
  body: Record<string, string>;
};

const categories: CategorySeed[] = JSON.parse(
  fs.readFileSync(path.join(seedDir, 'categories.json'), 'utf8'),
);
const parts: PartSeed[] = JSON.parse(fs.readFileSync(path.join(seedDir, 'parts.json'), 'utf8'));

const BODY_BLOCK_KEYS = ['whatIs', 'whatItDoes', 'where', 'whenYouHear'] as const;

function validateSeed(
  seedParts: PartSeed[],
  seedCategories: CategorySeed[],
  iconSlugs: Set<string> = new Set(CATEGORY_ICON_SLUGS),
): string[] {
  const errors: string[] = [];
  const categorySlugs = new Set(seedCategories.map((c) => c.slug));
  const seenSlugs = new Set<string>();

  for (const part of seedParts) {
    if (seenSlugs.has(part.slug)) {
      errors.push(`Duplicate part slug: ${part.slug}`);
    }
    seenSlugs.add(part.slug);

    if (part.summary_el.length > 160) {
      errors.push(`${part.slug}: summary_el exceeds 160 characters`);
    }

    for (const key of BODY_BLOCK_KEYS) {
      const text = part.body[key];
      if (!text || text.trim().length === 0) {
        errors.push(`${part.slug}: missing or empty body block "${key}"`);
      }
    }

    for (const slug of part.categorySlugs) {
      if (!categorySlugs.has(slug)) {
        errors.push(`${part.slug}: references unknown category "${slug}"`);
      }
    }

    const primaryCategory = part.categorySlugs[0];
    if (primaryCategory && !iconSlugs.has(primaryCategory)) {
      errors.push(
        `${part.slug}: primary category "${primaryCategory}" has no placeholder icon mapping`,
      );
    }
  }

  // Alias overlap -> reciprocal relatedParts
  const aliasToSlugs = new Map<string, string[]>();
  for (const part of seedParts) {
    for (const alias of part.aliases_el) {
      const list = aliasToSlugs.get(alias) ?? [];
      list.push(part.slug);
      aliasToSlugs.set(alias, list);
    }
  }

  for (const [alias, slugs] of aliasToSlugs) {
    if (slugs.length < 2) continue;

    const slugSet = new Set(slugs);
    for (const part of seedParts) {
      if (!slugSet.has(part.slug)) continue;
      const expected = slugs.filter((s) => s !== part.slug);
      for (const other of expected) {
        if (!part.relatedPartSlugs.includes(other)) {
          errors.push(
            `${part.slug}: alias "${alias}" overlaps "${other}" but relatedPartSlugs is missing`,
          );
        }
      }
    }
  }

  return errors;
}

describe('seed lint', () => {
  test('seed data is valid', () => {
    const errors = validateSeed(parts, categories);
    expect(errors).toEqual([]);
  });

  test('δίσκος alias is disambiguated with reciprocal links', () => {
    const diskosParts = parts.filter((p) => p.aliases_el.includes('δίσκος'));
    expect(diskosParts.length).toBeGreaterThanOrEqual(2);

    const slugs = diskosParts.map((p) => p.slug);
    for (const part of diskosParts) {
      const others = slugs.filter((s) => s !== part.slug);
      for (const other of others) {
        expect(part.relatedPartSlugs).toContain(other);
      }
    }
  });

  test('removing a reciprocal relatedPart fails validation', () => {
    const broken = parts.map((part) =>
      part.slug === 'diskos-frenou' ? { ...part, relatedPartSlugs: [] } : { ...part },
    );
    const errors = validateSeed(broken, categories);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.includes('diskos-frenou') && e.includes('δίσκος'))).toBe(true);
  });

  test('every part primary category has a placeholder icon mapping', () => {
    const errors = validateSeed(parts, categories);
    const iconErrors = errors.filter((e) => e.includes('placeholder icon mapping'));
    expect(iconErrors).toEqual([]);
  });

  test('removing all category icon mappings fails validation', () => {
    const errors = validateSeed(parts, categories, new Set());
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.some((e) => e.includes('placeholder icon mapping'))).toBe(true);
  });

  test('seed has approximately 50 parts', () => {
    expect(parts.length).toBeGreaterThanOrEqual(45);
    expect(parts.length).toBeLessThanOrEqual(55);
  });

  test('every priority alias resolves to at least one seeded part', () => {
    const content = fs.readFileSync(
      path.join(path.dirname(seedDir), 'docs', 'content', 'priority-aliases.md'),
      'utf8',
    );
    const seededSlugs = new Set(parts.map((p) => p.slug));

    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('|') || /^\s*\|[-|\s]*\|\s*$/.test(trimmed)) {
        continue;
      }

      const cells = trimmed
        .split('|')
        .map((cell) => cell.trim())
        .filter((cell) => cell.length > 0);

      if (cells.length < 3 || cells[0] === 'term') {
        continue;
      }

      const slugs = cells[1]
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const hasSeededSlug = slugs.some((slug) => seededSlugs.has(slug));
      expect(hasSeededSlug).toBe(true);
    }
  });
});
