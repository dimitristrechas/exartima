import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { HOME_CHIP_TERMS } from '../src/shared/chips';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function parsePriorityAliases() {
  const content = fs.readFileSync(
    path.join(rootDir, 'docs', 'content', 'priority-aliases.md'),
    'utf8',
  );
  const rows: { term: string; slugs: string[]; chip: boolean }[] = [];

  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('|') || /^\s*\|[-|\s]*\|\s*$/.test(trimmed)) {
      continue;
    }

    const cells = trimmed
      .split('|')
      .map((cell) => cell.trim())
      .filter((cell) => cell.length > 0);

    if (cells.length < 3) {
      continue;
    }

    const [term, slugList, chip] = cells;
    rows.push({
      term,
      slugs: slugList
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0),
      chip: chip === 'yes',
    });
  }

  return rows;
}

describe('homepage chips', () => {
  test('HOME_CHIP_TERMS matches chip: yes rows in priority-aliases.md', () => {
    const aliases = parsePriorityAliases();
    const expected = aliases
      .filter((a) => a.chip)
      .map((a) => a.term)
      .sort();
    const actual = [...HOME_CHIP_TERMS].sort();
    expect(actual).toEqual(expected);
  });

  test('chip count is within PRD range (6–10)', () => {
    expect(HOME_CHIP_TERMS.length).toBeGreaterThanOrEqual(6);
    expect(HOME_CHIP_TERMS.length).toBeLessThanOrEqual(10);
  });

  test('every chip term resolves to at least one seeded part', () => {
    const aliases = parsePriorityAliases();
    const parts = JSON.parse(fs.readFileSync(path.join(rootDir, 'seed', 'parts.json'), 'utf8'));
    const seededSlugs = new Set(parts.map((p: { slug: string }) => p.slug));

    for (const alias of aliases.filter((a) => a.chip)) {
      const hasSeededSlug = alias.slugs.some((slug) => seededSlugs.has(slug));
      expect(hasSeededSlug).toBe(true);
    }
  });
});
