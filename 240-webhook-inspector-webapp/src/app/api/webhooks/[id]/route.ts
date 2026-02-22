import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { Webhook, RequestRow, Request as RequestType } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const db = getDb();

    // specific webhook
    const webhook = db.prepare('SELECT * FROM webhooks WHERE id = ?').get(id) as Webhook | undefined;

    if (!webhook) {
      return NextResponse.json({ error: 'Webhook not found' }, { status: 404 });
    }

    // associated requests
    const rows = db.prepare('SELECT * FROM requests WHERE webhook_id = ? ORDER BY timestamp DESC').all(id) as RequestRow[];

    const requests: RequestType[] = rows.map((row) => {
      let headers = {};
      let query_params = {};

      try {
        headers = JSON.parse(row.headers);
      } catch (e) {
        console.error('Failed to parse headers', e);
      }

      try {
        query_params = JSON.parse(row.query_params);
      } catch (e) {
        console.error('Failed to parse query_params', e);
      }

      return {
        ...row,
        headers,
        query_params,
      };
    });

    return NextResponse.json({ webhook, requests });
  } catch (error) {
    console.error('Error fetching webhook:', error);
    return NextResponse.json({ error: 'Failed to fetch webhook' }, { status: 500 });
  }
}
