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
    if (!decoded?.userId) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const { db } = await connectToDatabase();
    let product = await db.collection('ip_assets').findOne({ id, ownerId: decoded.userId });

    if (!product) {
      // Fallback to products collection if not in ip_assets
      product = await db.collection('products').findOne({ id, userId: decoded.userId });
    }

    if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // AUTOMATIC PULLING LOGIC
    // If we have a task ID but no final image, check if it's finished now
    if (product.mockupTaskId && (!product.imageUrl || product.imageUrl.includes('placeholder'))) {
      const checkRes = await fetch(`${new URL(request.url).origin}/api/printful/generate-mockup?taskId=${product.mockupTaskId}`);
      const checkData = await checkRes.json();

      if (checkData.success && checkData.status === 'completed' && checkData.mockupUrl) {
        // Update database so we don't have to check again
        await db.collection('ip_assets').updateOne(
          { id: product.id },
          { $set: { imageUrl: checkData.mockupUrl, thumbnailUrl: checkData.mockupUrl, updatedAt: new Date() } }
        );
        product.imageUrl = checkData.mockupUrl;
        product.isMockupReady = true;
      } else {
        product.isMockupReady = false; // Tells frontend to show "Please wait"
      }
    } else {
      product.isMockupReady = true;
    }

    return NextResponse.json({ success: true, product });

  } catch (error) {
    console.error('Get Product Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// PUT and DELETE remain as they were in your previous version...
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const decoded = verifyToken(token);
    const body = await request.json();
    const { db } = await connectToDatabase();

    const updateData = { ...body, updatedAt: new Date() };
    delete updateData._id;
    delete updateData.id;

    await db.collection('ip_assets').updateOne({ id, ownerId: decoded.userId }, { $set: updateData });
    const updated = await db.collection('ip_assets').findOne({ id });
    return NextResponse.json({ success: true, product: updated });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    const decoded = verifyToken(token);
    const { db } = await connectToDatabase();
    await db.collection('ip_assets').deleteOne({ id, ownerId: decoded.userId });
    return NextResponse.json({ success: true, message: 'Deleted' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}