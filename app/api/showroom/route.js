import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

// Helper: Normalize MongoDB _id to id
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

// Helper: Map product images from various fields
function mapProductImages(product) {
  // Priority: thumbnailUrl > mockupImages[0] > imageUrl > images[0]
  const imageUrl = 
    product.thumbnailUrl || 
    (product.mockupImages && product.mockupImages[0]) || 
    product.imageUrl || 
    (product.images && product.images[0]) ||
    null;
  
  const allImages = product.mockupImages || product.images || [];
  
  return {
    ...product,
    imageUrl,  // Normalized primary image
    images: allImages,  // All available images
    hasValidImage: Boolean(imageUrl && typeof imageUrl === 'string' && imageUrl.match(/^https?:\/\//))
  };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    
    const { db } = await connectToDatabase();
    
    // Base product filter - NO IMAGE FILTER YET (filter in-memory after mapping)
    let productFilter = { 
      status: { $in: ['active', 'live'] },
      isPublic: true
    };
    
    // Add search if provided
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      productFilter.$or = [
        { name: searchRegex },
        { title: searchRegex },
        { description: searchRegex },
        { tags: searchRegex },
        { categories: searchRegex }
      ];
    }
    
    // Fetch products (get more to account for filtering)
    let products = await db.collection('products')
      .find(productFilter)
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();
    
    console.log(`📦 Found ${products.length} public products (before image filtering)`);
    
    // Log sample product to see field names
    if (products.length > 0) {
      const sample = products[0];
      console.log(`📋 Sample product fields:`, {
        id: sample.id || sample._id,
        hasImageUrl: !!sample.imageUrl,
        hasThumbnailUrl: !!sample.thumbnailUrl,
        hasMockupImages: !!(sample.mockupImages && sample.mockupImages.length),
        mockupImagesCount: sample.mockupImages?.length || 0
      });
    }
    
    // Map images and filter for valid ones
    const mappedProducts = products.map(mapProductImages);
    const validProducts = mappedProducts.filter(p => p.hasValidImage).slice(0, 100);
    
    console.log(`✅ Returning ${validProducts.length} products with valid images`);
    
    // Fetch creators
    const creators = await db.collection('users')
      .find({ 
        membershipTier: { $exists: true, $ne: null },
        username: { $exists: true, $ne: null, $ne: '' }
      })
      .limit(50)
      .toArray();
    
    console.log(`✅ Found ${creators.length} creators`);

    // Normalize all IDs
    const normalizedProducts = validProducts.map(p => normalizeId({
      id: p.id,
      title: p.title || p.name,
      name: p.title || p.name,
      description: p.description,
      imageUrl: p.imageUrl,
      images: p.images,
      price: p.price,
      userId: p.userId,
      status: p.status,
      isPublic: p.isPublic,
      sales: p.sales || p.salesCount || 0,
      salesCount: p.sales || p.salesCount || 0,
      baseProduct: p.baseProduct || p.catalogProductName,
      catalogProductName: p.catalogProductName,
      categories: p.categories,
      tags: p.tags,
      createdAt: p.createdAt
    }));
    
    const normalizedCreators = creators.map(c => normalizeId({
      id: c.id,
      username: c.username,
      name: c.name || c.displayName || c.username,
      displayName: c.displayName || c.name || c.username,
      avatar: c.avatar || c.avatarUrl,
      banner: c.banner || c.bannerUrl,
      bio: c.bio,
      membershipTier: c.membershipTier,
      stats: {
        totalProducts: 0,
        totalSales: 0,
        trending: false,
        featured: c.membershipTier === 'premium' || c.membershipTier === 'pro'
      }
    }));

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
    console.error('❌ SHOWROOM API ERROR:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message
    }, { status: 500 });
  }
}
