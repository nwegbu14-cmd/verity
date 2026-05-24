import { NextRequest, NextResponse } from 'next/server';
import { analyzePosting } from '@/lib/analyzePosting';

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== 'object' ||
    !('text' in body) ||
    typeof (body as Record<string, unknown>).text !== 'string'
  ) {
    return NextResponse.json({ error: 'Missing required field: text' }, { status: 400 });
  }

  const text = ((body as Record<string, unknown>).text as string).trim();

  if (text.length < 50) {
    return NextResponse.json(
      { error: 'Job posting is too short to analyze. Please paste a more complete description.' },
      { status: 422 }
    );
  }

  if (text.length > 20000) {
    return NextResponse.json(
      { error: 'Job posting exceeds the maximum length of 20,000 characters.' },
      { status: 422 }
    );
  }

  // Simulate processing time so the UI loading state feels meaningful
  await new Promise((resolve) => setTimeout(resolve, 2200));

  const result = analyzePosting(text);

  return NextResponse.json(result, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
