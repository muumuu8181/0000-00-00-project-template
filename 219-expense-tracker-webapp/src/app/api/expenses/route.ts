import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { expenses } from '@/db/schema';
import { desc } from 'drizzle-orm';

export async function GET() {
  try {
    const data = db.select().from(expenses).orderBy(desc(expenses.date)).all();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch expenses' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { amount, description, date, categoryId, receiptPath } = body;

    if (amount === undefined || !description || !date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const result = db.insert(expenses).values({
      amount: Number(amount),
      description,
      date,
      categoryId: categoryId ? Number(categoryId) : null,
      receiptPath,
    }).returning().get();

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create expense' }, { status: 500 });
  }
}
