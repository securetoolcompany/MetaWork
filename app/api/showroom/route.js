import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

// Helper: Normalize MongoDB _id to id for frontend compatibility
function normalizeId(doc) {
  if (!doc) return doc;
  if (!doc.id && doc._id) {
    doc.id = doc._id.toString();
  }
  if (doc._id) {
    doc._id = doc._id.toString();
  }
  return doc;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    
    const { db } = await connectToDatabase();
    
    // Base product filter with IMAGE VALIDATION
    // Only return products with valid image URLs
    let productFilter = { 
      status: { $in: ['active', 'live'] },
      isPublic: true
    };
    
    // Image validation filter - check multiple possible image fields
    const imageValidation = {
      $or: [
        { 
          imageUrl: { 
            $exists: true, 
            $ne: null, 
            $ne: ''
          } 
        },
        { 
          thumbnailUrl: { 
            $exists: true, 
            $ne: null, 
            $ne: ''
          } 
        },
        { 
          'mockupImages.0': { 
            $exists: true
          } 
        }
      ]
    };
    
    // Add SEARCH if provided (preserves image filters)
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      
      productFilter = {
        status: { $in: ['active', 'live'] },
        isPublic: true,
        $and: [
          imageValidation,
          { $or: [
            { name: searchRegex },
            { title: searchRegex },
            { description: searchRegex },
            { tags: searchRegex },
            { categories: searchRegex }
          ]}
        ]
      };
    } else {
      // No search - just add image validation
      productFilter = {
        ...productFilter,
        ...imageValidation
      };
    }
    
    // Fetch products with image validation
    const products = await db.collection('products')
      .find(productFilter)
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray();
    
    // Filter out products without any usable image (extra safety)
    const validProducts = products.filter(p => {
      const hasImageUrl = p.imageUrl && p.imageUrl.trim() !== '';
      const hasThumbnail = p.thumbnailUrl && p.thumbnailUrl.trim() !== '';
      const hasMockups = p.mockupImages && p.mockupImages.length > 0 && p.mockupImages[0];
      return hasImageUrl || hasThumbnail || hasMockups;
    });
    
    // Creator filter - also support search
    let creatorFilter = { 
      membershipTier: { $exists: true, $ne: null },
      username: { $exists: true, $ne: null, $ne: '' }
    };
    
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      creatorFilter = {
        ...creatorFilter,
        $or: [
          { username: searchRegex },
          { name: searchRegex },
          { displayName: searchRegex },
          { bio: searchRegex }
        ]
      };
    }
    
    const creators = await db.collection('users')
      .find(creatorFilter)
      .limit(50)
      .toArray();
    
    console.log(`📊 Showroom: ${validProducts.length} products, ${creators.length} creators (search: "${search || 'none'}")`);
    
    // Normalize and map products with best available image
    const normalizedProducts = validProducts.map(p => {
      const normalized = normalizeId(p);
      // Ensure imageUrl is set to best available image
      if (!normalized.imageUrl || normalized.imageUrl.trim() === '') {
        normalized.imageUrl = normalized.thumbnailUrl || 
                              (normalized.mockupImages && normalized.mockupImages[0]) || 
                              null;
      }
      return normalized;
    });
    
    const normalizedCreators = creators.map(normalizeId);

    return NextResponse.json({ 
      success: true,
      creators: normalizedCreators,
      products: normalizedProducts,
      stats: {
        displayingCreators: normalizedCreators.length,
        displayingProducts: normalizedProducts.length,
        searchTerm: search || null
      }
    });
    
  } catch (error) {
    console.error('❌ Showroom API Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
}
