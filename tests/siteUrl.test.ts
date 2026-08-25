import { afterEach, describe, expect, it, vi } from 'vitest';

import { getSiteUrl, isNoIndexEnvironment, isStagingHost } from '@/shared/siteUrl';

describe('siteUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns default when no env is set', () => {
    expect(getSiteUrl()).toBe('https://exartima.app');
  });

  it('prefers NEXT_PUBLIC_SITE_URL', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://test.exartima.app');
    expect(getSiteUrl()).toBe('https://test.exartima.app');
  });

  it('falls back to SITE_URL', () => {
    vi.stubEnv('SITE_URL', 'https://fallback.exartima.app');
    expect(getSiteUrl()).toBe('https://fallback.exartima.app');
  });

  it('strips path and trailing slash from env URL', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://test.exartima.app/foo/bar/');
    expect(getSiteUrl()).toBe('https://test.exartima.app');
  });

  it('falls back to default for invalid URL', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'not a url');
    expect(getSiteUrl()).toBe('https://exartima.app');
  });

  it('detects staging host exactly', () => {
    expect(isStagingHost('staging.exartima.app')).toBe(true);
  });

  it('detects staging subdomains', () => {
    expect(isStagingHost('www.staging.exartima.app')).toBe(true);
  });

  it('does not flag production host as staging', () => {
    expect(isStagingHost('exartima.app')).toBe(false);
    expect(isStagingHost('www.exartima.app')).toBe(false);
    expect(isStagingHost('')).toBe(false);
    expect(isStagingHost(null)).toBe(false);
  });

  it('detects noindex env flag', () => {
    vi.stubEnv('NEXT_PUBLIC_NOINDEX', 'true');
    expect(isNoIndexEnvironment()).toBe(true);
  });

  it('does not flag empty noindex env', () => {
    vi.stubEnv('NEXT_PUBLIC_NOINDEX', '');
    expect(isNoIndexEnvironment()).toBe(false);
  });
});
