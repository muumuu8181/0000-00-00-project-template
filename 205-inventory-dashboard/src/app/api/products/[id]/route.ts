import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

type Props = {
  params: Promise<{ id: string }>
}

export async function GET(req: NextRequest, props: Props) {
  try {
    const params = await props.params;
    const { id } = params;
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    return NextResponse.json(product);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, props: Props) {
  try {
    const params = await props.params;
    const { id } = params;
    const body = await req.json();
    const { name, sku, quantity, price, lowStockThreshold } = body;

    const updateTx = db.transaction(() => {
      const current = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as any;
      if (!current) throw new Error('Product not found');

      const stmt = db.prepare(`
        UPDATE products
        SET name = ?, sku = ?, quantity = ?, price = ?, lowStockThreshold = ?
        WHERE id = ?
      `);

      const info = stmt.run(name, sku, quantity, price, lowStockThreshold, id);

      // Log transaction if quantity changed
      if (quantity !== current.quantity) {
        const delta = quantity - current.quantity;
        // Use ADJUST for direct edits.
        db.prepare(`
          INSERT INTO transactions (productId, type, quantity, date)
          VALUES (?, ?, ?, datetime('now'))
        `).run(id, 'ADJUST', delta);
      }

      return { id, ...body };
    });

    const result = updateTx();
    return NextResponse.json(result);
  } catch (error: any) {
    if (error.message === 'Product not found') return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: Props) {
  try {
    const params = await props.params;
    const { id } = params;
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    if (info.changes === 0) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
