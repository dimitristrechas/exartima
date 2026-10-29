import { createHash } from 'node:crypto';
import { getPayload } from 'payload';

import config from '@/payload.config';
import { validateReportInput } from '@/reports/reports';

export const dynamic = 'force-dynamic';

function clientIpHash(request: Request): string | undefined {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() ?? 'unknown';
  return createHash('sha256').update(ip).digest('hex');
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Μη έγκυρο αίτημα.' }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const validated = validateReportInput({
    partSlug: input.partSlug,
    issueTypes: input.issueTypes,
    message: input.message,
    pageUrl: input.pageUrl,
  });
  if (!validated.ok) {
    return Response.json({ ok: false, error: validated.error }, { status: 400 });
  }

  try {
    const payload = await getPayload({ config });
    const partResult = await payload.find({
      collection: 'parts',
      where: {
        slug: { equals: validated.report.partSlug },
        _status: { equals: 'published' },
      },
      depth: 0,
      limit: 1,
    });
    const part = partResult.docs[0];
    if (!part) {
      return Response.json({ ok: false, error: 'Δεν βρέθηκε το εξάρτημα.' }, { status: 404 });
    }

    await payload.create({
      collection: 'content_reports',
      data: {
        part: part.id,
        issue_types: validated.report.issueTypes,
        message: validated.report.message,
        page_url: validated.report.pageUrl,
        status: 'new',
        reporter_ip_hash: clientIpHash(request),
      },
    });

    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return Response.json(
      { ok: false, error: 'Κάτι πήγε στραβά. Δοκίμασε ξανά αργότερα.' },
      { status: 500 },
    );
  }
}
