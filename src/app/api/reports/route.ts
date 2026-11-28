import { createHmac } from 'node:crypto';
import { getPayload } from 'payload';

import config from '@/payload.config';
import { createRateLimiter } from '@/reports/rateLimit';
import { validateReportInput } from '@/reports/reports';

export const dynamic = 'force-dynamic';

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

// Cloudflare sets cf-connecting-ip; x-forwarded-for is only a fallback for local/dev.
function clientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip')?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

function hashIp(ip: string): string {
  return createHmac('sha256', process.env.PAYLOAD_SECRET || 'exartima-reports')
    .update(ip)
    .digest('hex');
}

export async function POST(request: Request) {
  const ipHash = hashIp(clientIp(request));
  if (!limiter.allow(ipHash)) {
    return Response.json(
      { ok: false, error: 'Πολλές αναφορές σε λίγο χρόνο. Δοκίμασε ξανά σε λίγα λεπτά.' },
      { status: 429, headers: { 'Retry-After': '600' } },
    );
  }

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
        reporter_ip_hash: ipHash,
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
