import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

export const dynamic = 'force-dynamic';

/**
 * POST /api/metawork/products/create-from-edm
 * Finalizes the product creation by triggering the v2 Mockup Task 
 * and saving the product record with a mockupTaskId for auto-pulling.
 */
export async function POST(request) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    const { 
      catalogProductId, 
      edmDesignData, 
      title, 
      description, 
      price, 
      categories, 
      tags, 
      ipUsages,
      baseProductCost,
      adminMarkup,
      mockupStyleIds // Optional: passed from frontend if specific styles selected
    } = body;

    // --- 1. Trigger Printful v2 Mockup Task (Async) ---
    // Corrected per v2 documentation requirements
    const v2MockupResponse = await fetch('https://api.printful.com/v2/mockup-tasks', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        format: 'jpg', // Required top-level format
        products: [{
          source: 'catalog', // Required source identifier
          catalog_product_id: Number(catalogProductId),
          catalog_variant_ids: edmDesignData?.variant_ids || [], // Required variant mapping
          mockup_style_ids: mockupStyleIds || [], // Defaults to empty for auto-selection
          placements: edmDesignData?.placements?.map(p => ({
            placement: p.placement,
            technique: p.technique || 'dtg', // Default technique requirement
            layers: p.layers?.map(l => ({
              type: 'file', // Corrected from 'image' to 'file'
              url: l.url,
              position: l.position
            }))
          }))
        }]
      })
    });

    const taskData = await v2MockupResponse.json();
    const mockupTaskId = taskData.data?.id; // v2 uses numeric/string id

    if (!v2MockupResponse.ok) {
      console.warn('[Printful v2 Warning]: Task trigger failed, proceeding without mockupTaskId', taskData);
    }

    // --- 2. Save Product to Database ---
    const { db } = await connectToDatabase();
    
    const productId = body.productId || uuidv4();
    const now = new Date();

    const productRecord = {
      id: productId,
      userId: decoded.userId,
      title: title || 'Untitled Product',
      description: description || '',
      price: parseFloat(price) || 0,
      categories: categories || [],
      tags: tags || [],
      ipUsages: ipUsages || [],
      baseProductCost: baseProductCost || 0,
      adminMarkup: adminMarkup || 0,
      catalogProductId: Number(catalogProductId),
      edmDesignData: edmDesignData || null,
      mockupTaskId: mockupTaskId || null, // Stored for the auto-pull on GET
      imageUrl: null, // Initially null to trigger the "Generating" state in UI
      status: 'active',
      isPublic: true,
      showroomListed: true,
      createdAt: now,
      updatedAt: now
    };

    // Use upsert if productId was provided (edit mode)
    await db.collection('products').updateOne(
      { id: productId, userId: decoded.userId },
      { $set: productRecord },
      { upsert: true }
    );

    return NextResponse.json({
      success: true,
      productId,
      mockupTaskId,
      message: 'Product saved. Mockup task initiated.'
    });

  } catch (error) {
    console.error('Create Product Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}