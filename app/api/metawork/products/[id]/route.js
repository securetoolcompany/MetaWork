import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export async function GET(request, { params }) {
  try {
    const { db } = await connectToDatabase();
    const product = await db.collection('products').findOne({ id: params.id });

    if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // Auto-pull sync
    if (product.mockupTaskId && !product.imageUrl) {
      const origin = new URL(request.url).origin;
      const checkRes = await fetch(`${origin}/api/printful/generate-mockup?taskId=${product.mockupTaskId}`);
      const checkData = await checkRes.json();

      if (checkData.success && checkData.status === 'completed' && checkData.mockupUrl) {
        await db.collection('products').updateOne(
          { id: params.id },
          { $set: { imageUrl: checkData.mockupUrl, thumbnailUrl: checkData.mockupUrl } }
        );
        product.imageUrl = checkData.mockupUrl;
      }
    }

    return NextResponse.json({ success: true, product });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}