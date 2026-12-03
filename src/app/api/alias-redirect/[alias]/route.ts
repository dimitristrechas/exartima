import { notFound } from 'next/navigation';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';

import config from '@/payload.config';
import { resolveAliasRedirect } from '@/reports/reports';

export const dynamic = 'force-dynamic';

type AliasRouteParams = {
  params: Promise<{ alias: string }>;
};

/**
 * Phase 2 short alias URL: /ο/:alias → 307 part page (temporary: aliases change with content).
 * Public path is /ο/ (Greek omicron, per PRD §7); proxy.ts rewrites it here
 * because Next does not register routes under non-ASCII directory names.
 * One alias hit → the part; several → /search (disambiguation); none → 404.
 */
export async function GET(request: Request, { params }: AliasRouteParams) {
  const { alias } = await params;

  try {
    const payload = await getPayload({ config });
    const partsResult = await payload.find({
      collection: 'parts',
      where: { _status: { equals: 'published' } },
      depth: 0,
      limit: 1000,
    });

    const resolution = resolveAliasRedirect(
      partsResult.docs.map((doc) => ({
        slug: doc.slug,
        aliases_el: Array.isArray(doc.aliases_el)
          ? doc.aliases_el.filter((a): a is string => typeof a === 'string')
          : [],
      })),
      alias,
    );

    const base = new URL(request.url).origin;
    if (resolution.type === 'part') {
      return NextResponse.redirect(new URL(`/parts/${resolution.slug}`, base), 307);
    }
    if (resolution.type === 'search') {
      return NextResponse.redirect(
        new URL(`/search?q=${encodeURIComponent(resolution.query)}`, base),
        307,
      );
    }
  } catch {
    return NextResponse.json({ error: 'Κάτι πήγε στραβά.' }, { status: 500 });
  }

  notFound();
}
