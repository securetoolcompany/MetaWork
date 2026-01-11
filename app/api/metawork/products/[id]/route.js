import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic'; 

export async function GET(request, { params }) {
  // 1. TOP-LEVEL LOGGING (Must appear in Vercel logs)
  console.log('[METAWORK DEBUG] Incoming Params:', params);
  
  try {
    const { id } = params;

    // 2. RELAXED GUARD (Temporarily bypass isNaN to confirm routing)
    if (!id) {
      return NextResponse.json({ success: false, error: 'ID is missing' }, { status: 400 });
    }

    console.log(`[METAWORK DEBUG] Attempting Printful fetch for ID: ${id}`);

    // 3. LIVE FETCH
    const pfRes = await fetch(`https://api.printful.com/products/${id}`, {
      headers: { 
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      next: { revalidate: 0 } 
    });

    // If you reach here, Vercel WILL show "1 Outgoing Request"
    if (!pfRes.ok) {
      const errorData = await pfRes.json();
      console.error('[METAWORK DEBUG] Printful Error:', errorData);
      return NextResponse.json({ success: false, error: 'Not found in Printful' }, { status: 404 });
    }

    const pfData = await pfRes.json();
    const { db } = await connectToDatabase();
    
    const numericId = Number(id);
    const localProduct = await db.collection('products').findOne({ 
      $or: [{ id: id }, { id: numericId }, { catalogProductId: id }, { catalogProductId: numericId }] 
    });

    const mergedProduct = {
      ...(localProduct || {}),
      ...pfData.result.product,
      variants: pfData.result.variants || [],
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json({ success: true, product: mergedProduct });
  } catch (e) {
    console.error("[METAWORK DEBUG] Critical Catch:", e.message);
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}