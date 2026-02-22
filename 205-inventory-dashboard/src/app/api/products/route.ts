import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { Product } from '@/lib/types';

export async function GET() {
  try {
    const products = db.prepare('SELECT * FROM products').all() as Product[];
    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, sku, quantity, price, lowStockThreshold } = body;

    if (!name || !sku) {
      return NextResponse.json({ error: 'Name and SKU are required' }, { status: 400 });
    }

    const stmt = db.prepare(`
      INSERT INTO products (name, sku, quantity, price, lowStockThreshold)
      VALUES (?, ?, ?, ?, ?)
    `);

    const info = stmt.run(name, sku, quantity || 0, price || 0, lowStockThreshold || 5);

    return NextResponse.json({ id: info.lastInsertRowid, ...body }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
