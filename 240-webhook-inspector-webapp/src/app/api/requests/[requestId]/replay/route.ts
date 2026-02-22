import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { RequestRow } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ requestId: string }> }
) {
  const { requestId } = await params;
  const db = getDb();

  try {
    const { targetUrl } = await request.json();

    if (!targetUrl) {
      return NextResponse.json({ error: 'targetUrl is required' }, { status: 400 });
    }

    const row = db.prepare('SELECT * FROM requests WHERE id = ?').get(requestId) as RequestRow | undefined;

    if (!row) {
      return NextResponse.json({ error: 'Request not found' }, { status: 404 });
    }

    let headers: Record<string, string> = {};
    try {
      headers = JSON.parse(row.headers);
    } catch {
      // ignore
    }

    // Filter out problematic headers
    const filteredHeaders: Record<string, string> = {};
    const excludedHeaders = ['host', 'content-length', 'connection'];

    for (const [key, value] of Object.entries(headers)) {
      if (!excludedHeaders.includes(key.toLowerCase())) {
        filteredHeaders[key] = value;
      }
    }

    // Perform the replay
    const response = await fetch(targetUrl, {
      method: row.method,
      headers: filteredHeaders,
      body: row.method !== 'GET' && row.method !== 'HEAD' ? row.body : undefined,
    });

    // Return the result of the replay
    const responseBody = await response.text();

    return NextResponse.json({
      success: true,
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      body: responseBody,
    });

  } catch (error) {
    console.error('Replay failed:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Replay failed: ' + message }, { status: 500 });
  }
}
