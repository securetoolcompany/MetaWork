import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const { db } = await connectToDatabase();
    
    // 1. Check local DB
    const localProduct = await db.collection('products').findOne({ id: id });

    // 2. MANDATORY Live Fetch from Printful (This fixes the "No outgoing requests" issue)
    const pfRes = await fetch(`https://api.printful.com/products/${id}`, {
      headers: { 
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    if (!pfRes.ok) {
      console.error(`Printful API Error: ${pfRes.status}`);
      return NextResponse.json({ error: 'Failed to fetch from Printful' }, { status: pfRes.status });
    }

    const pfData = await pfRes.json();

    // 3. Construct the full object with variants
    const fullProduct = {
      ...(localProduct || {}),
      ...pfData.result.product,
      variants: pfData.result.variants // This is the data the frontend is waiting for
    };

    return NextResponse.json({ success: true, product: fullProduct });
  } catch (e) {
    console.error("Route Error:", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}