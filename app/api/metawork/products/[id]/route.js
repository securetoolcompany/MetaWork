import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/metawork/products/[id]
 * Get a single product by ID
 */
export async function GET(request, { params }) {
  try {
    const { id } = params;
    
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { db } = await connectToDatabase();

    const product = await db.collection('products').findOne({
      id,
      userId: decoded.userId
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, product });

  } catch (error) {
    console.error('Get Product API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/metawork/products/[id]
 * Update a product
 */
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      description,
      price,
      tags,
      userTags,          // NEW: User-defined custom tags
      categories,
      systemCategory,    // NEW: Primary category
      isPublic,
      showroomListed,
      status
    } = body;

    const { db } = await connectToDatabase();

    // Verify ownership
    const existingProduct = await db.collection('products').findOne({
      id,
      userId: decoded.userId
    });

    if (!existingProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Build update object with only provided fields
    const updateData = {
      updatedAt: new Date()
    };

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (tags !== undefined) {
      updateData.tags = Array.isArray(tags) 
        ? tags.map(t => t.trim().toLowerCase()).filter(Boolean)
        : [];
    }
    // NEW: Handle userTags (keep both tags and userTags in sync)
    if (userTags !== undefined) {
      const normalizedUserTags = Array.isArray(userTags) 
        ? userTags.map(t => t.trim().toLowerCase()).filter(Boolean)
        : [];
      updateData.userTags = normalizedUserTags;
      // Also update tags if not explicitly provided
      if (tags === undefined) {
        updateData.tags = normalizedUserTags;
      }
    }
    if (categories !== undefined) {
      updateData.categories = Array.isArray(categories) ? categories : [];
    }
    // NEW: Handle systemCategory (primary category)
    if (systemCategory !== undefined) {
      updateData.systemCategory = systemCategory || null;
    }
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    if (showroomListed !== undefined) updateData.showroomListed = showroomListed;
    if (status !== undefined) updateData.status = status;

    // Update the product
    await db.collection('products').updateOne(
      { id },
      { $set: updateData }
    );

    // Get updated product
    const updatedProduct = await db.collection('products').findOne({ id });

    return NextResponse.json({
      success: true,
      product: updatedProduct
    });

  } catch (error) {
    console.error('Update Product API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/metawork/products/[id]
 * Delete a product
 */
export async function DELETE(request, { params }) {
  try {
    const { id } = params;
    
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { db } = await connectToDatabase();

    // Verify ownership
    const existingProduct = await db.collection('products').findOne({
      id,
      userId: decoded.userId
    });

    if (!existingProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Delete the product
    await db.collection('products').deleteOne({ id });

    return NextResponse.json({
      success: true,
      message: 'Product deleted'
    });

  } catch (error) {
    console.error('Delete Product API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}
