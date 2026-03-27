import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { expenses } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PUT(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const id = Number(params.id);
    const body = await request.json();
    const { amount, description, date, categoryId, receiptPath } = body;

    const result = db.update(expenses)
      .set({
        amount: Number(amount),
        description,
        date,
        categoryId: categoryId ? Number(categoryId) : null,
        receiptPath,
      })
      .where(eq(expenses.id, id))
      .returning()
      .get();

    return NextResponse.json(result);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to update expense' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const id = Number(params.id);
    db.delete(expenses).where(eq(expenses.id, id)).run();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to delete expense' }, { status: 500 });
  }
}
