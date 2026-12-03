import { describe, expect, test } from 'vitest';
import { classifyTier, compareRanked, hasExactAlias, tierRank } from '../src/search/ranking';

describe('search ranking', () => {
  test('alias match beats everything', () => {
    const row = {
      name_el: 'Άλλο',
      summary_el: 'Άλλο',
      aliases_el: ['μπουζί'],
      keywords_el: [],
    };
    expect(classifyTier(row, 'μπουζι')).toBe('alias');
  });

  test('name match beats summary and body', () => {
    const row = {
      name_el: 'Μπουζί',
      summary_el: 'Άλλο',
      aliases_el: [],
      keywords_el: [],
    };
    expect(classifyTier(row, 'μπουζι')).toBe('name');
  });

  test('summary match beats body', () => {
    const row = {
      name_el: 'Άλλο',
      summary_el: 'Μπουζί',
      aliases_el: [],
      keywords_el: [],
    };
    expect(classifyTier(row, 'μπουζι')).toBe('summary_keyword');
  });

  test('keyword match is summary tier', () => {
    const row = {
      name_el: 'Άλλο',
      summary_el: 'Άλλο',
      aliases_el: [],
      keywords_el: ['μπουζί'],
    };
    expect(classifyTier(row, 'μπουζι')).toBe('summary_keyword');
  });

  test('no match falls back to body', () => {
    const row = {
      name_el: 'Άλλο',
      summary_el: 'Άλλο',
      aliases_el: [],
      keywords_el: [],
    };
    expect(classifyTier(row, 'μπουζι')).toBe('body');
  });

  test('tier rank ordering', () => {
    expect(tierRank.alias).toBeLessThan(tierRank.name);
    expect(tierRank.name).toBeLessThan(tierRank.summary_keyword);
    expect(tierRank.summary_keyword).toBeLessThan(tierRank.body);
  });

  test('exact alias match ranks above partial alias match', () => {
    const partial = { tier: 'alias' as const, exactAlias: false, name: 'Α' };
    const exact = { tier: 'alias' as const, exactAlias: true, name: 'Ω' };
    expect([partial, exact].sort(compareRanked)).toEqual([exact, partial]);
  });

  test('tier still beats exactness', () => {
    const alias = { tier: 'alias' as const, exactAlias: false, name: 'Ω' };
    const name = { tier: 'name' as const, exactAlias: true, name: 'Α' };
    expect([name, alias].sort(compareRanked)).toEqual([alias, name]);
  });

  test('hasExactAlias is diacritic- and case-insensitive', () => {
    expect(hasExactAlias(['Μπουζί'], 'μπουζι')).toBe(true);
    expect(hasExactAlias(['μπουζάκι'], 'μπουζι')).toBe(false);
    expect(hasExactAlias(null, 'μπουζι')).toBe(false);
  });
});
