import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic'; // Ensures the handler runs on every request

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const numericId = Number(id);

    if (isNaN(numericId)) {
      return NextResponse.json({ success: false, error: 'Invalid ID format' }, { status: 400 });
    }

    // 1. MANDATORY Live Fetch from Printful (Source of Truth)
    const pfRes = await fetch(`https://api.printful.com/products/${id}`, {
      headers: { 
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      next: { revalidate: 0 } 
    });

    if (!pfRes.ok) {
      return NextResponse.json({ success: false, error: 'Product not found in Printful' }, { status: 404 });
    }

    const pfData = await pfRes.json();

    // 2. Initialize DB connection
    const { db } = await connectToDatabase();
    
    const localProduct = await db.collection('products').findOne({ 
      $or: [
        { id: id }, 
        { id: numericId }, 
        { catalogProductId: id }, 
        { catalogProductId: numericId }
      ] 
    });

    // 3. Merge: Live Specs/Pricing override local fields
    const mergedProduct = {
      ...(localProduct || {}),
      ...pfData.result.product,
      variants: pfData.result.variants || [], 
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json({ success: true, product: mergedProduct });
  } catch (e) {
    console.error("Route Error:", e.message);
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}