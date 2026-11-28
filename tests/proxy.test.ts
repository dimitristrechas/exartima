import type { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { proxy } from '@/proxy';

function makeRequest(host: string, pathname: string): NextRequest {
  const url = new URL(`http://${host}${pathname}`);
  const nextUrl = {
    pathname: url.pathname,
    clone() {
      return new URL(url.toString());
    },
  };
  return {
    headers: new Headers({ host }),
    nextUrl,
    url: url.toString(),
  } as unknown as NextRequest;
}

describe('proxy', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('allows public routes on production', () => {
    const response = proxy(makeRequest('exartima.app', '/'));
    expect(response.status).toBe(200);
    expect(response.headers.get('X-Robots-Tag')).toBeNull();
  });

  it('blocks /admin on production host', () => {
    const response = proxy(makeRequest('exartima.app', '/admin'));
    expect(response.status).toBe(404);
  });

  it('blocks nested /admin routes on production host', () => {
    const response = proxy(makeRequest('exartima.app', '/admin/collections/parts'));
    expect(response.status).toBe(404);
  });

  it.each([
    '/api/users/first-register',
    '/api/users/login',
    '/api/users',
    '/api/graphql',
    '/api/graphql-playground',
  ])('blocks Payload auth/admin API %s on production host', (pathname) => {
    const response = proxy(makeRequest('exartima.app', pathname));
    expect(response.status).toBe(404);
  });

  it('allows Payload auth API on localhost', () => {
    const response = proxy(makeRequest('localhost:3005', '/api/users/login'));
    expect(response.status).toBe(200);
  });

  it('sets noindex header when NEXT_PUBLIC_NOINDEX is true', () => {
    vi.stubEnv('NEXT_PUBLIC_NOINDEX', 'true');
    const response = proxy(makeRequest('exartima.app', '/'));
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
  });

  it('allows /admin on localhost by default', () => {
    const response = proxy(makeRequest('localhost:3000', '/admin'));
    expect(response.status).toBe(200);
  });

  it('blocks /admin when ADMIN_DISABLED is set', () => {
    vi.stubEnv('ADMIN_DISABLED', '1');
    const response = proxy(makeRequest('localhost:3000', '/admin'));
    expect(response.status).toBe(404);
  });

  it('keeps public API routes open on production', () => {
    const response = proxy(makeRequest('exartima.app', '/api/health'));
    expect(response.status).toBe(200);
  });

  it('rewrites the Greek /ο/ alias path to the internal redirect route', () => {
    const response = proxy(
      makeRequest('exartima.app', '/%CE%BF/%CE%BC%CF%80%CE%BF%CF%85%CE%B6%CE%AF'),
    );
    expect(response.headers.get('x-middleware-rewrite')).toContain('/api/alias-redirect/');
  });

  it('does not rewrite ordinary routes', () => {
    const response = proxy(makeRequest('exartima.app', '/parts/mpouzi'));
    expect(response.headers.get('x-middleware-rewrite')).toBeNull();
  });
});
