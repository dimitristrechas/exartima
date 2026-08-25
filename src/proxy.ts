import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { isNoIndexEnvironment, isStagingHost } from './shared/siteUrl';

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

export function proxy(request: NextRequest) {
  const host = request.headers.get('host') ?? '';
  const noindex = isStagingHost(host) || isNoIndexEnvironment();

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
