import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

/**
 * Helper: Normalize image URL - adds https: prefix if needed
 * Priority: thumbnailUrl > mockupImages[0] > imageUrl > images[0]
 */
function normalizeImageUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  
  // Add https: prefix if URL starts with //
  if (trimmed.startsWith('//')) {
    return 'https:' + trimmed;
  }
  
  return trimmed;
}

/**
 * Helper: Get best available image from product
 * Priority: thumbnailUrl > mockupImages[0] > imageUrl > images[0]
 */
function getProductImageUrl(product) {
  // Try thumbnailUrl first
  if (product.thumbnailUrl) {
    return normalizeImageUrl(product.thumbnailUrl);
  }
  
  // Try mockupImages array
  if (product.mockupImages && product.mockupImages.length > 0 && product.mockupImages[0]) {
    return normalizeImageUrl(product.mockupImages[0]);
  }
  
  // Try imageUrl
  if (product.imageUrl) {
    return normalizeImageUrl(product.imageUrl);
  }
  
  // Try images array
  if (product.images && product.images.length > 0 && product.images[0]) {
    return normalizeImageUrl(product.images[0]);
  }
  
  return null;
}

/**
 * Helper: Check if string is valid ObjectId
 */
function isValidObjectId(str) {
  if (!str || typeof str !== 'string') return false;
  return /^[a-fA-F0-9]{24}$/.test(str);
}

/**
 * GET /api/products/[id]
 * Fetch a single product by ID
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    
    console.log(`🔍 Looking up product: ${id}`);
    
    // First try finding by id field
    let product = await db.collection('products').findOne({ id: id });
    
    // If not found and ID is valid ObjectId, try _id
    if (!product && isValidObjectId(id)) {
      console.log(`  → Trying ObjectId lookup for: ${id}`);
      product = await db.collection('products').findOne({ _id: new ObjectId(id) });
    }
    
    if (!product) {
      console.log(`❌ Product not found: ${id}`);
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }
    
    console.log(`✅ Found product: ${product.title || product.name || id}`);

    // Normalize product ID and image URL
    const normalizedProduct = {
      ...product,
      id: product.id || product._id?.toString(),
      _id: product._id?.toString(),
      imageUrl: getProductImageUrl(product),
      images: product.mockupImages || product.images || []
    };

    // Fetch creator info
    let creator = null;
    const creatorId = product.userId || product.creatorId;
    if (creatorId) {
      // Try by id field first
      creator = await db.collection('users').findOne(
        { id: creatorId },
        { projection: { password: 0 } }
      );
      
      // If not found and valid ObjectId, try _id
      if (!creator && isValidObjectId(creatorId)) {
        creator = await db.collection('users').findOne(
          { _id: new ObjectId(creatorId) },
          { projection: { password: 0 } }
        );
      }
    }

    // Fetch related products (same category or by same creator)
    const productIdForExclusion = product.id || product._id?.toString();
    const relatedProducts = await db.collection('products')
      .find({
        $and: [
          { 
            $or: [
              { id: { $ne: productIdForExclusion } },
              { _id: { $ne: product._id } }
            ]
          },
          {
            $or: [
              { userId: creatorId },
              { creatorId: creatorId },
              { categories: { $in: product.categories || [] } }
            ]
          }
        ],
        isPublic: true,
        status: { $in: ['active', 'live'] }
      })
      .limit(4)
      .toArray();

    return NextResponse.json({
      success: true,
      product: normalizedProduct,
      creator: creator ? {
        id: creator.id || creator._id?.toString(),
        username: creator.username,
        name: creator.name || creator.displayName || creator.username,
        avatar: creator.avatar || creator.avatarUrl,
        bio: creator.bio
      } : null,
      relatedProducts: relatedProducts.map(p => ({
        id: p.id || p._id?.toString(),
        title: p.title || p.name,
        name: p.title || p.name,
        price: p.price,
        imageUrl: getProductImageUrl(p)
      }))
    });

  } catch (error) {
    console.error('❌ Product API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}
