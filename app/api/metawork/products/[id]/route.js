import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic'; 

export async function GET(request, { params }) {
  // 1. TOP-LEVEL LOGGING
  console.log('[METAWORK DEBUG] Initializing handler');

  try {
    // 2. THE CRITICAL FIX: Await params for Next.js 15 compatibility
    const resolvedParams = await params; 
    const id = resolvedParams?.id;

    console.log('[METAWORK DEBUG] Resolved ID:', id);

    if (!id || id === 'undefined') {
      return NextResponse.json({ success: false, error: 'Invalid or missing ID' }, { status: 400 });
    }

    // 3. MANDATORY Live Fetch from Printful
    const pfRes = await fetch(`https://api.printful.com/products/${id}`, {
      headers: { 
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      next: { revalidate: 0 } 
    });

    if (!pfRes.ok) {
      console.error('[METAWORK DEBUG] Printful Not Found');
      return NextResponse.json({ success: false, error: 'Product not found in Printful' }, { status: 404 });
    }

    const pfData = await pfRes.json();
    const { db } = await connectToDatabase();
    
    const numericId = Number(id);
    const localProduct = await db.collection('products').findOne({ 
      $or: [
        { id: id }, 
        { id: numericId }, 
        { catalogProductId: id }, 
        { catalogProductId: numericId }
      ] 
    });

    const mergedProduct = {
      ...(localProduct || {}),
      ...pfData.result.product,
      variants: pfData.result.variants || [], 
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json({ success: true, product: mergedProduct });
  } catch (e) {
    console.error("[METAWORK DEBUG] Route Error:", e.message);
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}