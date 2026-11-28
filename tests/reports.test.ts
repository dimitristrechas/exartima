import { describe, expect, it } from 'vitest';

import { resolveAliasRedirect, validateReportInput } from '@/reports/reports';

describe('validateReportInput', () => {
  it('accepts a valid report', () => {
    expect(
      validateReportInput({
        partSlug: 'mpouzi',
        issueTypes: ['name', 'image'],
        message: 'Λάθος όνομα',
        pageUrl: '/parts/mpouzi',
      }),
    ).toEqual({
      ok: true,
      report: {
        partSlug: 'mpouzi',
        issueTypes: ['name', 'image'],
        message: 'Λάθος όνομα',
        pageUrl: '/parts/mpouzi',
      },
    });
  });

  it('accepts a report without optional message', () => {
    const result = validateReportInput({ partSlug: 'mpouzi', issueTypes: ['description'] });
    expect(result).toEqual({
      ok: true,
      report: {
        partSlug: 'mpouzi',
        issueTypes: ['description'],
        message: undefined,
        pageUrl: undefined,
      },
    });
  });

  it('rejects a missing part slug', () => {
    expect(validateReportInput({ partSlug: '  ', issueTypes: ['name'] }).ok).toBe(false);
  });

  it('rejects empty issue types', () => {
    expect(validateReportInput({ partSlug: 'mpouzi', issueTypes: [] }).ok).toBe(false);
  });

  it('rejects unknown issue types', () => {
    expect(validateReportInput({ partSlug: 'mpouzi', issueTypes: ['price'] }).ok).toBe(false);
  });

  it.each(['../etc', 'Mpouzi', 'mp ouzi', 'x'.repeat(201)])('rejects invalid slug %s', (slug) => {
    expect(validateReportInput({ partSlug: slug, issueTypes: ['name'] }).ok).toBe(false);
  });

  it.each(['https://evil.example/x', '//evil.example', '/parts/a b', `/${'x'.repeat(500)}`])(
    'rejects page URL %s',
    (pageUrl) => {
      expect(validateReportInput({ partSlug: 'mpouzi', issueTypes: ['name'], pageUrl }).ok).toBe(
        false,
      );
    },
  );

  it('rejects an overlong message', () => {
    expect(
      validateReportInput({ partSlug: 'mpouzi', issueTypes: ['name'], message: 'x'.repeat(2001) })
        .ok,
    ).toBe(false);
  });
});

describe('resolveAliasRedirect malformed input', () => {
  it('does not throw on a stray percent sign', () => {
    expect(resolveAliasRedirect([{ slug: 'mpouzi', aliases_el: [] }], '100%')).toEqual({
      type: 'none',
    });
  });
});

describe('resolveAliasRedirect', () => {
  const parts = [
    { slug: 'mpouzi', aliases_el: ['μπουζί', 'ντούζες'] },
    { slug: 'diskos-frenou', aliases_el: ['δίσκος', 'δισκόπλακα'] },
    { slug: 'diskos-symplekti', aliases_el: ['δίσκος', 'πλατό'] },
  ];

  it('resolves a unique alias to the part slug', () => {
    expect(resolveAliasRedirect(parts, 'μπουζί')).toEqual({ type: 'part', slug: 'mpouzi' });
  });

  it('is diacritic- and case-insensitive', () => {
    expect(resolveAliasRedirect(parts, 'ΜΠΟΥΖΙ')).toEqual({ type: 'part', slug: 'mpouzi' });
    expect(resolveAliasRedirect(parts, 'ντουζες')).toEqual({ type: 'part', slug: 'mpouzi' });
  });

  it('resolves a raw part slug', () => {
    expect(resolveAliasRedirect(parts, 'mpouzi')).toEqual({ type: 'part', slug: 'mpouzi' });
  });

  it('sends ambiguous aliases to search for disambiguation', () => {
    const result = resolveAliasRedirect(parts, 'δίσκος');
    expect(result.type).toBe('search');
  });

  it('returns none for unknown aliases', () => {
    expect(resolveAliasRedirect(parts, 'zzz-άγνωστο')).toEqual({ type: 'none' });
    expect(resolveAliasRedirect(parts, '   ')).toEqual({ type: 'none' });
  });
});
