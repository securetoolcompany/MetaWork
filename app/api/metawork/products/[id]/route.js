import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic'; 

export async function GET(request, { params }) {
  // CRITICAL: Log immediately to see what Next.js is passing
  console.log('[METAWORK DEBUG] Received params:', params);

  try {
    // Ensure we are grabbing the string ID correctly
    const id = params.id;

    if (!id || id === 'undefined' || id === '[object Object]') {
      console.error('[METAWORK DEBUG] Invalid ID detected:', id);
      return NextResponse.json({ success: false, error: 'Invalid ID' }, { status: 400 });
    }

    console.log(`[METAWORK DEBUG] Fetching live specs for ID: ${id}`);

    // 1. Live Fetch from Printful (The logic Vercel was missing)
    const pfRes = await fetch(`https://api.printful.com/products/${id}`, {
      headers: { 
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      next: { revalidate: 0 }
    });

    if (!pfRes.ok) {
      const pfError = await pfRes.text();
      console.error('[METAWORK DEBUG] Printful Error:', pfError);
      return NextResponse.json({ success: false, error: 'Not found in Printful' }, { status: 404 });
    }

    const pfData = await pfRes.json();

    // 2. Initialize DB connection
    const { db } = await connectToDatabase();
    const numericId = Number(id);
    
    // Fetch local metadata
    const localProduct = await db.collection('products').findOne({ 
      $or: [
        { id: id }, 
        { id: numericId }, 
        { catalogProductId: id }, 
        { catalogProductId: numericId }
      ] 
    });

    // 3. Merge and Return
    const mergedProduct = {
      ...(localProduct || {}),
      ...pfData.result.product,
      variants: pfData.result.variants || [],
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json({ success: true, product: mergedProduct });
  } catch (e) {
    console.error("[METAWORK DEBUG] Handler Crash:", e.message);
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}