import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request, { params }) {
  try {
    const { id } = params; // This is the ID from the URL
    const { db } = await connectToDatabase();
    
    // 1. MANDATORY Live Fetch from Printful
    const pfRes = await fetch(`https://api.printful.com/products/${id}`, {
      headers: { 
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      next: { revalidate: 0 } // Bypass Next.js cache for fresh pricing
    });

    if (!pfRes.ok) {
      return NextResponse.json({ success: false, error: 'Product not found in Printful' }, { status: 404 });
    }

    const pfData = await pfRes.json();

    // 2. Fetch local metadata (e.g., your mockups, internal status)
    // Ensure we match the ID type (Printful IDs are often numbers)
    const localProduct = await db.collection('products').findOne({ 
      $or: [
        { id: id }, 
        { id: Number(id) }, 
        { catalogProductId: id }, 
        { catalogProductId: Number(id) }
      ] 
    });

    // 3. Merge: Live Specs/Pricing override local stale fields
    const mergedProduct = {
      ...(localProduct || {}),
      ...pfData.result.product,
      variants: pfData.result.variants || [], // Fresh variant/pricing array
      lastUpdated: new Date().toISOString()
    };

    return NextResponse.json({ success: true, product: mergedProduct });
  } catch (e) {
    console.error("Route Error:", e.message);
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}