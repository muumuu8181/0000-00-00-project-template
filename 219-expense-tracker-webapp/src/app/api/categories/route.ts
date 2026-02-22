import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { categories } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET() {
  try {
    const data = db.select().from(categories).all();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, monthlyLimit } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    // Check if exists
    const existing = db.select().from(categories).where(eq(categories.name, name)).get();

    let result;
    if (existing) {
      result = db.update(categories)
        .set({ monthlyLimit: monthlyLimit ?? existing.monthlyLimit })
        .where(eq(categories.id, existing.id))
        .returning()
        .get();
    } else {
      result = db.insert(categories)
        .values({ name, monthlyLimit: monthlyLimit ?? 0 })
        .returning()
        .get();
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to save category' }, { status: 500 });
  }
}
