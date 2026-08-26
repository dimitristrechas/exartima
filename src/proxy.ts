import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { isNoIndexEnvironment, isStagingHost } from './shared/siteUrl';

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

const PRODUCTION_HOSTS = new Set(['exartima.app', 'www.exartima.app']);

function isProductionHost(host: string): boolean {
  return PRODUCTION_HOSTS.has(host);
}

function isAdminDisabled(): boolean {
  return process.env.ADMIN_DISABLED === '1' || process.env.ADMIN_DISABLED === 'true';
}

function isAdminRoute(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export function proxy(request: NextRequest) {
  const host = request.headers.get('host') ?? '';
  const noindex = isStagingHost(host) || isNoIndexEnvironment();
  const blockAdmin =
    (isProductionHost(host) || isAdminDisabled()) && isAdminRoute(request.nextUrl.pathname);

  if (blockAdmin) {
    return new NextResponse('Not Found', { status: 404 });
  }

  const requestHeaders = new Headers(request.headers);
  if (noindex) {
    requestHeaders.set('x-noindex', '1');
  } else {
    requestHeaders.delete('x-noindex');
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (noindex) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return response;
}
