import { describe, expect, test } from 'vitest';
import { normalizeGreek } from '../src/shared/normalizeGreek';

describe('normalizeGreek', () => {
  test('strips diacritics', () => {
    expect(normalizeGreek('άέήίόύώ')).toBe('αεηιουω');
  });

  test('lowercases and handles final sigma', () => {
    expect(normalizeGreek('Μπουζί')).toBe('μπουζι');
    expect(normalizeGreek('ψαλίδις')).toBe('ψαλιδισ');
  });

  test('collapses whitespace and trims', () => {
    expect(normalizeGreek('  μπουζί  ')).toBe('μπουζι');
    expect(normalizeGreek('τακάκια  .')).toBe('τακακια .');
  });

  test('returns empty string for empty input', () => {
    expect(normalizeGreek('')).toBe('');
  });
});
