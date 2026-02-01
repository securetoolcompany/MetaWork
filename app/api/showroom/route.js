import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

// Helper: Normalize MongoDB _id to id
function normalizeId(doc) {
  if (!doc) return doc;
  // Ensure we ALWAYS set doc.id from _id if id doesn't exist
  if (!doc.id && doc._id) {
    doc.id = doc._id.toString();
  }
  if (doc._id) {
    doc._id = doc._id.toString();
  }
  return doc;
}

/**
 * Helper: Normalize image URL - adds https: prefix if needed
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
 * Helper: Map product images from various fields
 * Priority: thumbnailUrl > mockupImages[0] > imageUrl > images[0]
 * More lenient validation - accepts any non-empty string
 */
function mapProductImages(product, logDetails = false) {
  let imageUrl = null;
  let imageSource = 'none';
  
  // Try thumbnailUrl first
  if (product.thumbnailUrl && typeof product.thumbnailUrl === 'string' && product.thumbnailUrl.trim()) {
    imageUrl = normalizeImageUrl(product.thumbnailUrl);
    imageSource = 'thumbnailUrl';
  }
  // Try mockupImages array
  else if (product.mockupImages && product.mockupImages.length > 0 && product.mockupImages[0]) {
    imageUrl = normalizeImageUrl(product.mockupImages[0]);
    imageSource = 'mockupImages[0]';
  }
  // Try imageUrl
  else if (product.imageUrl && typeof product.imageUrl === 'string' && product.imageUrl.trim()) {
    imageUrl = normalizeImageUrl(product.imageUrl);
    imageSource = 'imageUrl';
  }
  // Try images array
  else if (product.images && product.images.length > 0 && product.images[0]) {
    imageUrl = normalizeImageUrl(product.images[0]);
    imageSource = 'images[0]';
  }
  
  // Check if we have a valid image (any non-empty string is valid)
  const hasValidImage = Boolean(imageUrl && imageUrl.length > 0);
  
  if (logDetails) {
    console.log(`  📸 Product ${product.id || product._id}: imageSource=${imageSource}, hasValidImage=${hasValidImage}`);
  }
  
  return {
    ...product,
    imageUrl,  // Normalized primary image
    images: product.mockupImages || product.images || [],
    hasValidImage,
    _imageSource: imageSource  // For debugging
  };
}

// ... (keep all your helper functions: normalizeId, normalizeImageUrl, mapProductImages)

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    
    const { db } = await connectToDatabase();
    
    let productFilter = { 
      status: { $in: ['active', 'live'] },
      isPublic: true
    };
    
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
    
    let products = await db.collection('products')
      .find(productFilter)
      .sort({ createdAt: -1 })
      .toArray();
    
    const mappedProducts = products.map((p, i) => mapProductImages(p, i < 3));
    const validProducts = mappedProducts.filter(p => p.hasValidImage);
    
    const creators = await db.collection('users')
      .find({ 
        membershipTier: { $exists: true, $ne: null },
        username: { $exists: true, $ne: null, $ne: '' }
      })
      .toArray();

    const normalizedProducts = validProducts.map(p => {
      const withId = normalizeId(p);
      
      return {
        id: withId.id,
        _id: withId._id,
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
        categories: p.categories || [],
        tags: p.tags || [],
        createdAt: p.createdAt,
        // CRITICAL: Restore these for the frontend components
        hasValidImage: true, 
        _imageSource: p._imageSource
      };
    });
    
    const normalizedCreators = creators.map(c => {
      const withId = normalizeId(c);
      // Calculate real stats for the "Robust" Aisle view
      const userProducts = normalizedProducts.filter(p => p.userId === withId.id);
      
      return {
        id: withId.id,
        username: c.username,
        name: c.name || c.displayName || c.username,
        displayName: c.displayName || c.name || c.username,
        avatar: c.avatar || c.avatarUrl,
        banner: c.banner || c.bannerUrl,
        bio: c.bio,
        membershipTier: c.membershipTier,
        stats: {
          totalProducts: userProducts.length, // Now dynamic
          totalSales: userProducts.reduce((sum, p) => sum + (p.salesCount || 0), 0),
          trending: false,
          featured: c.membershipTier === 'premium' || c.membershipTier === 'pro'
        }
      };
    });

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