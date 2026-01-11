import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const { db } = await connectToDatabase();
    
    // 1. Get local product data (for mockup status, etc.)
    const product = await db.collection('products').findOne({ id });

    // 2. Fetch LIVE data from Printful to get current pricing/variants
    // Using the catalogProductId which is what Printful uses for API lookups
    const printfulId = product?.catalogProductId || id;
    const pfRes = await fetch(`https://api.printful.com/products/${printfulId}`, {
      headers: { 'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}` }
    });
    const pfData = await pfRes.json();

    if (!product && !pfRes.ok) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // 3. Merge Printful's variant/pricing data into the response
    const liveProduct = {
      ...(product || {}),
      ...(pfData.result?.product || {}),
      variants: pfData.result?.variants || [] // This is what the pricing table needs
    };

    // 4. Existing Auto-pull sync logic
    if (liveProduct.mockupTaskId && !liveProduct.imageUrl) {
      const origin = new URL(request.url).origin;
      const checkRes = await fetch(`${origin}/api/printful/generate-mockup?taskId=${liveProduct.mockupTaskId}`);
      const checkData = await checkRes.json();

      if (checkData.success && checkData.status === 'completed' && checkData.mockupUrl) {
        await db.collection('products').updateOne(
          { id: params.id },
          { $set: { imageUrl: checkData.mockupUrl, thumbnailUrl: checkData.mockupUrl } }
        );
        liveProduct.imageUrl = checkData.mockupUrl;
        liveProduct.thumbnailUrl = checkData.mockupUrl;
      }
    }

    return NextResponse.json({ success: true, product: liveProduct });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}