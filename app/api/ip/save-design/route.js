import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (!token) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });

    const decoded = verifyToken(token);
    if (!decoded?.userId) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const body = await request.json();
    const {
      name,
      description,
      edmDesignData, // Expecting placement data from Printful Designer
      printfulProductId,
      // ... other fields
    } = body;

    // 1. Trigger Printful v2 Mockup Task
    let mockupTaskId = null;
    if (printfulProductId && edmDesignData) {
      try {
        const v2Response = await fetch(`https://api.printful.com/v2/mockup-tasks`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
            'Content-Type': 'application/json',
            'X-Printful-Webhook-Secret': process.env.PRINTFUL_WEBHOOK_SECRET // Optional for v2
          },
          body: JSON.stringify({
            products: [{
              catalog_product_id: parseInt(printfulProductId),
              // Map EDM placements to v2 structure
              placements: edmDesignData.placements?.map(p => ({
                placement: p.placement,
                layers: p.layers?.map(l => ({
                  type: l.type || 'image',
                  url: l.url,
                  position: l.position
                }))
              }))
            }]
          }),
        });
        
        const taskData = await v2Response.json();
        mockupTaskId = taskData.data?.id; // v2 uses numeric id
      } catch (e) {
        console.error('v2 Mockup Trigger Failed:', e);
      }
    }

    const { db } = await connectToDatabase();
    const ipAssetId = uuidv4();
    const ipAsset = {
      id: ipAssetId,
      ownerId: decoded.userId,
      name: name.trim(),
      mockupTaskId, 
      imageUrl: null,
      status: 'unlisted',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    await db.collection('ip_assets').insertOne(ipAsset);

    return NextResponse.json({ success: true, ipAssetId, mockupTaskId });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}