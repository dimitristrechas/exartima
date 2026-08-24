import { describe, expect, test } from 'vitest';
import { classifyTier, tierRank } from '../src/search/ranking';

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
});
