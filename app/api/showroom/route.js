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

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const systemCategory = searchParams.get('systemCategory') || '';
    const userTags = searchParams.get('userTags')?.split(',').filter(Boolean) || [];
    const tags = searchParams.get('tags')?.split(',').filter(Boolean) || [];
    const category = searchParams.get('category') || '';
    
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
    
    // Filter by systemCategory (NEW)
    if (systemCategory) {
      productFilter.$and = productFilter.$and || [];
      productFilter.$and.push({
        $or: [
          { systemCategory: systemCategory },
          { categories: systemCategory }
        ]
      });
    } else if (category) {
      // Legacy category filter
      productFilter.$and = productFilter.$and || [];
      productFilter.$and.push({
        $or: [
          { systemCategory: category },
          { categories: category }
        ]
      });
    }
    
    // Filter by userTags (NEW) or legacy tags
    const combinedTags = [...new Set([...tags, ...userTags])];
    if (combinedTags.length > 0) {
      productFilter.$and = productFilter.$and || [];
      productFilter.$and.push({
        $or: [
          { tags: { $in: combinedTags } },
          { userTags: { $in: combinedTags } }
        ]
      });
    }
    
    // Fetch products (get more to account for filtering)
    let products = await db.collection('products')
      .find(productFilter)
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();
    
    console.log(`📦 Found ${products.length} public products (before image filtering)`);
    
    // Log first few products for debugging image sources
    if (products.length > 0) {
      console.log(`📋 Sample product image sources:`);
      products.slice(0, 3).forEach((p, i) => {
        const hasThumbnail = Boolean(p.thumbnailUrl);
        const hasMockups = Boolean(p.mockupImages && p.mockupImages.length > 0);
        const hasImageUrl = Boolean(p.imageUrl);
        const hasImages = Boolean(p.images && p.images.length > 0);
        console.log(`  ${i+1}. ${(p.title || p.name || 'Unnamed').substring(0, 30)}: thumbnail=${hasThumbnail}, mockups=${hasMockups}, imageUrl=${hasImageUrl}, images=${hasImages}`);
      });
    }
    
    // Map images for all products (log first 3 for debugging)
    const mappedProducts = products.map((p, i) => mapProductImages(p, i < 3));
    
    // Filter for products with valid images and take top 100
    const validProducts = mappedProducts.filter(p => p.hasValidImage).slice(0, 100);
    
    // Also count products without valid images for logging
    const invalidCount = mappedProducts.filter(p => !p.hasValidImage).length;
    
    console.log(`✅ Returning ${validProducts.length} products with valid images (${invalidCount} filtered out)`);
    
    // Fetch creators - include ALL users who have at least one product OR one IP asset
    // First get unique userIds from products and IP assets
    const productOwnerIds = await db.collection('products').distinct('userId', {
      status: { $in: ['active', 'live'] },
      isPublic: true
    });
    
    const ipOwnerIds = await db.collection('ip_assets').distinct('ownerId', {
      $or: [
        { status: 'listed', isMinted: true },
        { status: 'minted', minted: true },
        { minted: true, isPublic: true }
      ]
    });
    
    // Also get owners by userId field in ip_assets
    const ipUserIds = await db.collection('ip_assets').distinct('userId', {
      $or: [
        { status: 'listed', isMinted: true },
        { status: 'minted', minted: true },
        { minted: true, isPublic: true }
      ]
    });
    
    // Combine all unique owner IDs
    const allOwnerIds = [...new Set([...productOwnerIds, ...ipOwnerIds, ...ipUserIds])].filter(Boolean);
    
    console.log(`📊 Found ${allOwnerIds.length} unique content owners`);
    
    // Fetch creators who are content owners OR have a membership tier
    const creators = await db.collection('users')
      .find({ 
        $and: [
          { username: { $exists: true, $ne: null, $ne: '' } },
          {
            $or: [
              { id: { $in: allOwnerIds } },
              { _id: { $in: allOwnerIds.map(id => id) } },
              { membershipTier: { $exists: true, $ne: null } }
            ]
          }
        ]
      })
      .limit(100)
      .toArray();
    
    console.log(`✅ Found ${creators.length} creators (content owners + members)`);

    // Normalize all IDs and clean up internal fields
    const normalizedProducts = validProducts.map(p => {
      // Normalize the raw product first to ensure id is set from _id
      const withId = normalizeId(p);
      
      return {
        id: withId.id,  // Now guaranteed to exist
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
        categories: p.categories,
        systemCategory: p.systemCategory,
        tags: p.tags,
        userTags: p.userTags,
        createdAt: p.createdAt
      };
    });
    
    // Get unique categories for filter UI
    const categoriesAgg = await db.collection('products').aggregate([
      { $match: { isPublic: true, status: { $in: ['active', 'live'] } } },
      { $project: { 
        allCategories: { 
          $setUnion: [
            { $ifNull: [{ $cond: [{ $isArray: '$categories' }, '$categories', ['$categories']] }, []] },
            { $cond: [{ $ifNull: ['$systemCategory', false] }, ['$systemCategory'], []] }
          ] 
        } 
      }},
      { $unwind: '$allCategories' },
      { $group: { _id: '$allCategories' } },
      { $match: { _id: { $ne: null, $ne: '' } } }
    ]).toArray();
    
    const availableCategories = categoriesAgg.map(c => c._id).filter(Boolean);

    // Get popular tags
    const tagsAgg = await db.collection('products').aggregate([
      { $match: { isPublic: true, status: { $in: ['active', 'live'] } } },
      { $project: { 
        allTags: { 
          $setUnion: [
            { $ifNull: ['$tags', []] }, 
            { $ifNull: ['$userTags', []] }
          ] 
        } 
      }},
      { $unwind: '$allTags' },
      { $group: { _id: '$allTags', count: { $sum: 1 } } },
      { $match: { _id: { $ne: null, $ne: '' } } },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]).toArray();
    
    const popularTags = tagsAgg.map(t => ({ tag: t._id, count: t.count }));
    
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
      filters: {
        categories: availableCategories,
        popularTags
      },
      stats: {
        displayingCreators: normalizedCreators.length,
        displayingProducts: normalizedProducts.length,
        searchTerm: search || null,
        categoryFilter: systemCategory || category || null,
        tagFilters: combinedTags.length > 0 ? combinedTags : null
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
