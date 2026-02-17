import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  try {
    // 1) Auth like your other routes
    const authHeader = request.headers.get('authorization');
    const token =
      authHeader?.substring(7) ||
      request.cookies.get('auth_token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    // 2) Body from client
    const body = await request.json();
    const {
      externalProductId,
      printfulTemplateId,
      selectedIPs,
      baseProduct,
      name,
      costAnalysis,
    } = body;

    if (!externalProductId || !baseProduct) {
      return NextResponse.json(
        { error: 'externalProductId and baseProduct are required' },
        { status: 400 }
      );
    }

    // 3) DB connection
    const { db } = await connectToDatabase();
    const products = db.collection('products');

    const now = new Date();

    // 4) Upsert draft for this user
    const result = await products.findOneAndUpdate(
      {
        userId: decoded.userId,
        externalProductId,
      },
      {
        $set: {
          userId: decoded.userId,
          externalProductId,
          printfulTemplateId: printfulTemplateId || null,
          selectedIPs: selectedIPs || [],
          baseProduct,
          name: name || baseProduct?.name || 'Untitled Design',
          costAnalysis: costAnalysis || null,
          status: 'draft',
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      {
        upsert: true,
        returnDocument: 'after',
      }
    );

    return NextResponse.json(
      {
        success: true,
        draftId: result.value?._id?.toString(),
        externalProductId,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error('❌ save-draft error:', err);
    return NextResponse.json(
      { error: err.message || 'Failed to save draft' },
      { status: 500 }
    );
  }
}
