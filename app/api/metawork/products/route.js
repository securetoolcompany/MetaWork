import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * Helper: Normalize image URL - adds https: prefix if needed
 */
function normalizeImageUrl(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  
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
  if (product.thumbnailUrl) {
    return normalizeImageUrl(product.thumbnailUrl);
  }
  if (product.mockupImages && product.mockupImages.length > 0 && product.mockupImages[0]) {
    return normalizeImageUrl(product.mockupImages[0]);
  }
  if (product.imageUrl) {
    return normalizeImageUrl(product.imageUrl);
  }
  if (product.images && product.images.length > 0 && product.images[0]) {
    return normalizeImageUrl(product.images[0]);
  }
  return null;
}

/**
 * Helper: Normalize MongoDB _id to id
 */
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

/**
 * GET /api/metawork/products
 * List products with filtering support for systemCategory and userTags
 * 
 * Query Parameters:
 * - search: Text search in title/description
 * - systemCategory: Filter by primary category
 * - userTags: Comma-separated list of tags to filter by
 * - category: Filter by category (legacy support)
 * - status: Filter by status (default: active,live)
 * - showroomListed: Filter by showroom listing status (true/false)
 * - page: Pagination page (default: 1)
 * - limit: Items per page (default: 50)
 * - sort: Sort field (default: createdAt)
 * - order: Sort order (asc/desc, default: desc)
 * - public: If true, returns public products only (no auth required)
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const search = searchParams.get('search') || '';
    const systemCategory = searchParams.get('systemCategory') || '';
    const userTags = searchParams.get('userTags')?.split(',').filter(Boolean) || [];
    const tags = searchParams.get('tags')?.split(',').filter(Boolean) || [];
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status')?.split(',').filter(Boolean) || ['active', 'live'];
    const showroomListed = searchParams.get('showroomListed');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const sort = searchParams.get('sort') || 'createdAt';
    const order = searchParams.get('order') === 'asc' ? 1 : -1;
    const isPublicRequest = searchParams.get('public') === 'true';
    
    // Optional auth to identify current user
    let currentUserId = null;
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (token) {
      try {
        const decoded = verifyToken(token);
        currentUserId = decoded?.userId;
      } catch (e) {
        // Token invalid, continue without user context
      }
    }

    const { db } = await connectToDatabase();

    // Build query
    const query = {};
    
    // Public request - show only public products
    if (isPublicRequest) {
      query.isPublic = true;
      query.status = { $in: status };
    } else if (currentUserId) {
      // Authenticated user - show their products or public products
      query.$or = [
        { userId: currentUserId },
        { isPublic: true, status: { $in: status } }
      ];
    } else {
      // No auth and not public request - show only public products
      query.isPublic = true;
      query.status = { $in: status };
    }

    // Search by title/description
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { title: searchRegex },
          { name: searchRegex },
          { description: searchRegex }
        ]
      });
    }

    // Filter by systemCategory (NEW)
    if (systemCategory) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { systemCategory: systemCategory },
          { categories: systemCategory }  // Legacy support
        ]
      });
    } else if (category) {
      // Legacy category filter
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { systemCategory: category },
          { categories: category }
        ]
      });
    }

    // Filter by userTags (NEW) or legacy tags
    const combinedTags = [...new Set([...tags, ...userTags])];
    if (combinedTags.length > 0) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { tags: { $in: combinedTags } },
          { userTags: { $in: combinedTags } }
        ]
      });
    }

    // Filter by showroom listing status
    if (showroomListed !== null && showroomListed !== undefined) {
      query.showroomListed = showroomListed === 'true';
    }

    // Get total count for pagination
    const totalCount = await db.collection('products').countDocuments(query);

    // Build sort object
    const sortObj = {};
    sortObj[sort] = order;

    // Fetch products with pagination
    const products = await db.collection('products')
      .find(query)
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    // Process products - normalize IDs and images
    const processedProducts = products.map(p => {
      const normalized = normalizeId(p);
      return {
        id: normalized.id,
        _id: normalized._id,
        title: p.title || p.name,
        name: p.title || p.name,
        description: p.description,
        price: p.price,
        imageUrl: getProductImageUrl(p),
        images: p.mockupImages || p.images || [],
        categories: p.categories || [],
        systemCategory: p.systemCategory || null,
        tags: p.tags || [],
        userTags: p.userTags || [],
        userId: p.userId,
        status: p.status,
        isPublic: p.isPublic,
        showroomListed: p.showroomListed,
        minted: p.minted,
        sales: p.sales || p.salesCount || 0,
        baseProduct: p.baseProduct || p.catalogProductName,
        createdAt: p.createdAt,
        updatedAt: p.updatedAt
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

    return NextResponse.json({
      success: true,
      products: processedProducts,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      },
      filters: {
        categories: availableCategories,
        popularTags
      }
    });

  } catch (error) {
    console.error('Products List API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}
