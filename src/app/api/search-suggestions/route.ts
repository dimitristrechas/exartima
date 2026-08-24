import { NextResponse } from 'next/server';

import { suggestParts } from '@/search/suggest';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q')?.trim() ?? '';

  if (query.length < 2) {
    return NextResponse.json({ suggestions: [] as never[] });
  }

  const suggestions = await suggestParts(query, 5);
  return NextResponse.json({ suggestions });
}
