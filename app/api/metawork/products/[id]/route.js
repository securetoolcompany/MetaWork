import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = verifyToken(token);
    const { db } = await connectToDatabase();
    
    let product = await db.collection('ip_assets').findOne({ id, ownerId: decoded.userId });
    if (!product) product = await db.collection('products').findOne({ id, userId: decoded.userId });
    if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // Auto-pull check for v2 task
    if (product.mockupTaskId && !product.imageUrl) {
      const origin = new URL(request.url).origin;
      const checkRes = await fetch(`${origin}/api/printful/generate-mockup?taskId=${product.mockupTaskId}`);
      const checkData = await checkRes.json();

      if (checkData.success && checkData.status === 'completed' && checkData.mockupUrl) {
        await db.collection('ip_assets').updateOne(
          { id: product.id },
          { $set: { imageUrl: checkData.mockupUrl, updatedAt: new Date() } }
        );
        product.imageUrl = checkData.mockupUrl;
        product.isMockupReady = true;
      } else {
        product.isMockupReady = false;
      }
    } else {
      product.isMockupReady = !!product.imageUrl;
    }

    return NextResponse.json({ success: true, product });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}