import type { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { proxy } from '@/proxy';

function makeRequest(host: string, pathname: string): NextRequest {
  return {
    headers: new Headers({ host }),
    nextUrl: { pathname },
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

  it('allows /admin on staging host', () => {
    const response = proxy(makeRequest('staging.exartima.app', '/admin'));
    expect(response.status).toBe(200);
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
});
