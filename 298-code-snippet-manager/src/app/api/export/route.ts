import { getSnippets } from '@/lib/actions';
import { NextResponse } from 'next/server';

export async function GET() {
  const snippets = await getSnippets();

  return new NextResponse(JSON.stringify(snippets, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': 'attachment; filename="snippets.json"',
    },
  });
}
