import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    const decoded = verifyToken(token);
    const body = await request.json();

    // 1. Trigger Printful v2 Mockup Task (Async)
    const v2Res = await fetch('https://api.printful.com/v2/mockup-tasks', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        format: 'jpg',
        products: [{
          source: 'catalog',
          catalog_product_id: Number(body.catalogProductId),
          catalog_variant_ids: body.edmDesignData.variant_ids || [],
          placements: body.edmDesignData.placements?.map(p => ({
            placement: p.placement,
            technique: 'dtg',
            layers: p.layers?.map(l => ({ type: 'file', url: l.url, position: l.position }))
          }))
        }]
      })
    });
    const taskData = await v2Res.json();

    // 2. Save Product to MongoDB with the Task ID
    const { db } = await connectToDatabase();
    const product = {
      ...body,
      userId: decoded.userId,
      mockupTaskId: taskData.data?.id, // Numeric ID for auto-pull
      imageUrl: null, // UI stays in "generating" state
      createdAt: new Date()
    };

    await db.collection('products').insertOne(product);
    return NextResponse.json({ success: true, mockupTaskId: taskData.data?.id });

  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}