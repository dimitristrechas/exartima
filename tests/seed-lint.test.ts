import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { isDomain } from '../src/shared/domains';
import { normalizeGreek } from '../src/shared/normalizeGreek';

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
  status?: 'draft' | 'published';
  body: Record<string, string>;
};

const categories: CategorySeed[] = JSON.parse(
  fs.readFileSync(path.join(seedDir, 'categories.json'), 'utf8'),
);
const parts: PartSeed[] = JSON.parse(fs.readFileSync(path.join(seedDir, 'parts.json'), 'utf8'));

const BODY_BLOCK_KEYS = ['whatIs', 'whatItDoes', 'where', 'whenYouHear'] as const;

function validateSeed(seedParts: PartSeed[], seedCategories: CategorySeed[]): string[] {
  const errors: string[] = [];
  const categoryBySlug = new Map(seedCategories.map((c) => [c.slug, c]));
  const seenSlugs = new Set<string>();

  for (const part of seedParts) {
    if (seenSlugs.has(part.slug)) {
      errors.push(`Duplicate part slug: ${part.slug}`);
    }
    seenSlugs.add(part.slug);

    if (part.status !== undefined && part.status !== 'draft' && part.status !== 'published') {
      errors.push(`${part.slug}: invalid status "${part.status}"`);
    }

    if (part.summary_el.length > 160) {
      errors.push(`${part.slug}: summary_el exceeds 160 characters`);
    }

    for (const key of BODY_BLOCK_KEYS) {
      const text = part.body[key];
      if (!text || text.trim().length === 0) {
        errors.push(`${part.slug}: missing or empty body block "${key}"`);
      }
    }

    for (const domain of part.domains) {
      if (!isDomain(domain)) errors.push(`${part.slug}: unknown domain "${domain}"`);
    }

    for (const slug of part.categorySlugs) {
      const category = categoryBySlug.get(slug);
      if (!category) {
        errors.push(`${part.slug}: references unknown category "${slug}"`);
      } else if (!category.domains.some((d) => part.domains.includes(d))) {
        errors.push(`${part.slug}: category "${slug}" shares no domain with the part`);
      }
    }
  }

  for (const category of seedCategories) {
    for (const domain of category.domains) {
      if (!isDomain(domain)) errors.push(`category ${category.slug}: unknown domain "${domain}"`);
    }
  }

  const partsBySlug = new Map(seedParts.map((p) => [p.slug, p]));
  for (const part of seedParts) {
    for (const other of part.relatedPartSlugs) {
      const related = partsBySlug.get(other);
      if (other === part.slug) {
        errors.push(`${part.slug}: relatedPartSlugs contains itself`);
      } else if (!related) {
        errors.push(`${part.slug}: references unknown related part "${other}"`);
      } else if (!related.relatedPartSlugs.includes(part.slug)) {
        errors.push(`${part.slug}: related part "${other}" does not link back`);
      }
    }
  }

  // Alias overlap -> reciprocal relatedParts
  const aliasToSlugs = new Map<string, string[]>();
  for (const part of seedParts) {
    for (const alias of new Set(part.aliases_el.map(normalizeGreek))) {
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
    expect(
      errors.some((e) => e.includes('diskos-frenou') && e.includes(normalizeGreek('δίσκος'))),
    ).toBe(true);
  });

  test('seed has all phases published: ~160 parts, ~80+ car', () => {
    const published = parts.filter((p) => (p.status ?? 'published') === 'published');
    expect(published.length).toBeGreaterThanOrEqual(155);
    expect(published.length).toBeLessThanOrEqual(170);
    const carCount = parts.filter((p) => p.domains.includes('car')).length;
    expect(carCount).toBeGreaterThanOrEqual(80);
    expect(carCount).toBeLessThanOrEqual(90);
    for (const domain of ['motorcycle', 'tool', 'construction', 'farmland'] as const) {
      const count = parts.filter((p) => p.domains.includes(domain)).length;
      expect(count).toBeGreaterThanOrEqual(15);
    }
  });

  test('every priority alias resolves to at least one seeded part', () => {
    const content = fs.readFileSync(
      path.join(path.dirname(seedDir), 'docs', 'content', 'priority-aliases.md'),
      'utf8',
    );
    const partsBySlug = new Map(parts.map((p) => [p.slug, p]));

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

      const term = normalizeGreek(cells[0]);
      const resolves = slugs.some((slug) => {
        const part = partsBySlug.get(slug);
        if (!part) return false;
        return [part.name_el, ...part.aliases_el, ...(part.keywords_el ?? [])].some((text) =>
          normalizeGreek(text).includes(term),
        );
      });
      expect(resolves, `priority term "${cells[0]}" → ${cells[1]}`).toBe(true);
    }
  });
});
