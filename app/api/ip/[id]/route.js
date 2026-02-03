import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { ObjectId } from 'mongodb';

// Get single IP asset details
export async function GET(request, { params }) {
  try {
    const { id } = await params; 
    const { db } = await connectToDatabase();

    // 1. PUBLIC FETCH: Query 'ip_assets' by the custom ID string
    // This allows guests/incognito to see the asset
    const ipAsset = await db.collection('ip_assets').findOne({ id: id });

    if (!ipAsset) {
      return NextResponse.json({ error: 'IP asset not found' }, { status: 404 });
    }

    // 2. OPTIONAL AUTH: Check if the visitor is the owner (for metadata/stats)
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('auth_token')?.value;
    const token = authHeader?.substring(7) || cookieToken;
    
    let isOwner = false;
    if (token) {
      try {
        const decoded = verifyToken(token);
        if (decoded?.userId === ipAsset.ownerId) {
          isOwner = true;
        }
      } catch (e) {
        // Token invalid or expired, proceed as guest
      }
    }

    // 3. FETCH RELATED DATA (History and Products)
    const [ownershipHistory, products] = await Promise.all([
      db.collection('ip_ownership_history').find({ ipAssetId: id }).sort({ timestamp: -1 }).toArray(),
      db.collection('products').find({ ipAssetId: id }).toArray()
    ]);

    return NextResponse.json({
      success: true,
      ipAsset: ipAsset,
      ownershipHistory,
      products,
      isOwner
    });

  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Update IP asset (licensing settings)
export async function PUT(request, { params }) {
  try {
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('auth_token')?.value;
    const token = authHeader?.substring(7) || cookieToken;
    
    if (!token) {
      return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    const { id } = params;
    const body = await request.json();
    const { name, description, licensable, licenseFeeUsd, tags, userTags, category, systemCategory, isPublic } = body;
    
    // Validate systemCategory if provided
    const allowedCategories = ['artwork', 'logo', 'pattern', 'typography', 'photography', 'illustration', 'other'];
    
    const { db } = await connectToDatabase();
    
    const ipAsset = await db.collection('ip_assets').findOne({
      id,
      ownerId: decoded.userId
    });
    
    if (!ipAsset) {
      return NextResponse.json({ error: 'IP asset not found' }, { status: 404 });
    }
    
    const updateData = { updatedAt: new Date() };
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (licensable !== undefined) updateData.licensable = licensable;
    if (licenseFeeUsd !== undefined) updateData.licenseFeeUsd = licenseFeeUsd;
    
    // Handle tags and userTags
    if (userTags !== undefined) {
      const normalizedTags = Array.isArray(userTags) 
        ? userTags.map(t => String(t).trim().toLowerCase()).filter(Boolean)
        : [];
      updateData.userTags = normalizedTags;
      updateData.tags = normalizedTags; // Keep both in sync
    } else if (tags !== undefined) {
      const normalizedTags = Array.isArray(tags) 
        ? tags.map(t => String(t).trim().toLowerCase()).filter(Boolean)
        : [];
      updateData.tags = normalizedTags;
      updateData.userTags = normalizedTags; // Keep both in sync
    }
    
    // Handle category and systemCategory
    if (systemCategory !== undefined && allowedCategories.includes(systemCategory.toLowerCase())) {
      updateData.systemCategory = systemCategory.toLowerCase();
      updateData.category = systemCategory.toLowerCase(); // Keep both in sync
    } else if (category !== undefined && allowedCategories.includes(category.toLowerCase())) {
      updateData.category = category.toLowerCase();
      updateData.systemCategory = category.toLowerCase(); // Keep both in sync
    }
    
    if (isPublic !== undefined) updateData.isPublic = isPublic;
    
    await db.collection('ip_assets').updateOne(
      { id },
      { $set: updateData }
    );
    
    const updated = await db.collection('ip_assets').findOne({ id });
    
    return NextResponse.json({ success: true, ipAsset: updated });
  } catch (error) {
    console.error('Update IP asset error:', error);
    return NextResponse.json({ error: 'Failed to update IP asset' }, { status: 500 });
  }
}

// Delete IP asset
export async function DELETE(request, { params }) {
  try {
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('auth_token')?.value;
    const token = authHeader?.substring(7) || cookieToken;
    
    if (!token) {
      return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    const { id } = params;
    const { db } = await connectToDatabase();
    
    const ipAsset = await db.collection('ip_assets').findOne({
      id,
      ownerId: decoded.userId
    });
    
    if (!ipAsset) {
      return NextResponse.json({ error: 'IP asset not found' }, { status: 404 });
    }
    
    // Check if IP is used in any products
    const productsUsingIP = await db.collection('products')
      .find({ ipAssetId: id })
      .toArray();
    
    if (productsUsingIP.length > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete IP that is used in products',
        productsCount: productsUsingIP.length 
      }, { status: 400 });
    }
    
    await db.collection('ip_assets').deleteOne({ id });
    
    return NextResponse.json({ success: true, message: 'IP asset deleted' });
  } catch (error) {
    console.error('Delete IP asset error:', error);
    return NextResponse.json({ error: 'Failed to delete IP asset' }, { status: 500 });
  }
}
