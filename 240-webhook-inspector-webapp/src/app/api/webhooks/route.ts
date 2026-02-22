import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const db = getDb();
    const id = uuidv4();
    const createdAt = new Date().toISOString();

    let name = 'Untitled Webhook';
    try {
      const body = await request.json();
      if (body.name) {
        name = body.name;
      }
    } catch {
      // Ignore if no body or invalid JSON
    }

    const stmt = db.prepare('INSERT INTO webhooks (id, name, created_at) VALUES (?, ?, ?)');
    stmt.run(id, name, createdAt);

    return NextResponse.json({ id, name, created_at: createdAt }, { status: 201 });
  } catch (error) {
    console.error('Error creating webhook:', error);
    return NextResponse.json({ error: 'Failed to create webhook' }, { status: 500 });
  }
}
