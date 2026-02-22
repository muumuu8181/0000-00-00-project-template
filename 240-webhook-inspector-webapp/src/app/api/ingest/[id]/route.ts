import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/lib/db';
import { Webhook } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function handleWebhook(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = getDb();

  // Verify webhook exists
  const webhook = db.prepare('SELECT id FROM webhooks WHERE id = ?').get(id) as Webhook | undefined;

  if (!webhook) {
    return NextResponse.json({ error: 'Webhook URL not found' }, { status: 404 });
  }

  try {
    const requestId = uuidv4();
    const method = request.method;
    const url = new URL(request.url);
    const queryParams = Object.fromEntries(url.searchParams.entries());

    // Headers
    const headers: Record<string, string> = {};
    request.headers.forEach((value, key) => {
      headers[key] = value;
    });

    // Body
    // We clone the request because reading body might consume it, though here we only read once.
    const body = await request.text();

    const timestamp = new Date().toISOString();

    const stmt = db.prepare(`
      INSERT INTO requests (id, webhook_id, method, headers, body, query_params, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      requestId,
      id,
      method,
      JSON.stringify(headers),
      body,
      JSON.stringify(queryParams),
      timestamp
    );

    return NextResponse.json({ success: true, id: requestId }, { status: 200 });
  } catch (error) {
    console.error('Error ingesting webhook:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export const GET = handleWebhook;
export const POST = handleWebhook;
export const PUT = handleWebhook;
export const PATCH = handleWebhook;
export const DELETE = handleWebhook;
export const HEAD = handleWebhook;
export const OPTIONS = handleWebhook;
