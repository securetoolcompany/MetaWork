// app/api/metawork/products/list/route.js
import { connectToDatabase } from '@/lib/mongodb';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const { db } = await connectToDatabase();

    const products = await db
      .collection('products')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({ products });
  } catch (error) {
    console.error('[API] Failed to fetch products:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
