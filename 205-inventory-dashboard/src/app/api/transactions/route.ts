import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const transactions = db.prepare(`
      SELECT t.*, p.name as productName
      FROM transactions t
      LEFT JOIN products p ON t.productId = p.id
      ORDER BY date DESC
    `).all();
    return NextResponse.json(transactions);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, type, quantity } = body;

    if (!productId || !type || quantity === undefined) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const insertTx = db.transaction(() => {
        const currentProd = db.prepare('SELECT quantity FROM products WHERE id = ?').get(productId) as {quantity: number} | undefined;
        if (!currentProd) throw new Error('Product not found');

        let newQuantity = 0;
        let delta = 0;

        if (type === 'IN') {
            newQuantity = currentProd.quantity + Number(quantity);
            delta = Number(quantity);
        } else if (type === 'OUT') {
            newQuantity = currentProd.quantity - Number(quantity);
            delta = Number(quantity); // Storing absolute amount for OUT usually, or negative?
            // Let's store positive quantity for IN/OUT, type distinguishes.
        } else if (type === 'ADJUST') {
            newQuantity = Number(quantity);
            delta = newQuantity - currentProd.quantity;
            // For ADJUST, we log the delta? Or the new quantity?
            // Let's log the delta to be consistent with "movement".
        }

        const stmt = db.prepare(`
          INSERT INTO transactions (productId, type, quantity, date)
          VALUES (?, ?, ?, datetime('now'))
        `);
        // For ADJUST, we store delta. For IN/OUT we store the amount moved.
        const logQuantity = type === 'ADJUST' ? delta : Number(quantity);

        const info = stmt.run(productId, type, logQuantity);

        db.prepare('UPDATE products SET quantity = ? WHERE id = ?').run(newQuantity, productId);

        return info.lastInsertRowid;
    });

    const txId = insertTx();

    return NextResponse.json({ id: txId, ...body }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
