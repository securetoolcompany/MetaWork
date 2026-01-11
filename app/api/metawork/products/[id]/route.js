import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const { db } = await connectToDatabase();
    
    // 1. Check local DB (optional metadata)
    const localProduct = await db.collection('products').findOne({ id: id });

    // 2. MANDATORY Live Fetch from Printful (This fixes 'No outgoing requests')
    const pfRes = await fetch(`https://api.printful.com/products/${id}`, {
      headers: { 
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!pfRes.ok) {
      console.error(`Printful API Error: ${pfRes.status}`);
      return NextResponse.json({ success: false, error: 'Not found in Printful' }, { status: 404 });
    }

    const pfData = await pfRes.json();

    // 3. Merge and return
    const fullProduct = {
      ...(localProduct || {}),
      ...pfData.result.product,
      variants: pfData.result.variants || [] // The frontend table needs this!
    };

    return NextResponse.json({ success: true, product: fullProduct });
  } catch (e) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}