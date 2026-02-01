import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/ip/library
 * Get global IP library - only listed (minted) IP from all creators
 * Supports search, category filter, and pagination
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const systemCategory = searchParams.get('systemCategory') || ''; // NEW: Filter by system category
    const tags = searchParams.get('tags')?.split(',').filter(Boolean) || [];
    const userTags = searchParams.get('userTags')?.split(',').filter(Boolean) || []; // NEW: Filter by user tags
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const excludeOwner = searchParams.get('excludeOwner'); // Exclude own IP from global view
    const includeOwn = searchParams.get('includeOwn') === 'true'; // Include user's own IP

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

    // Build query for listed IP only
    // Support both old format (isMinted, status: 'listed') and new format (minted, status: 'minted')
    const query = {
      $or: [
        { status: 'listed', isMinted: true },
        { status: 'minted', minted: true },
        { minted: true, isPublic: true }
      ]
    };

    // Exclude current user's IP from global view if requested
    if (excludeOwner && currentUserId) {
      query.ownerId = { $ne: currentUserId };
    }

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by category (supports both old 'category' and new 'systemCategory')
    if (systemCategory) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { systemCategory: systemCategory },
          { category: systemCategory }
        ]
      });
    } else if (category) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { category: category },
          { systemCategory: category }
        ]
      });
    }

    // Filter by tags (supports both old 'tags' and new 'userTags')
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

    // Get total count for pagination
    const totalCount = await db.collection('ip_assets').countDocuments(query);

    // Fetch IP assets with pagination
    const ipAssets = await db.collection('ip_assets')
      .find(query)
      .sort({ usageCount: -1, createdAt: -1 }) // Popular first
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    // Get unique categories for filter UI (both category and systemCategory fields)
    const categoryField = await db.collection('ip_assets').distinct('category', {
      $or: [
        { status: 'listed', isMinted: true },
        { status: 'minted', minted: true },
        { minted: true, isPublic: true }
      ]
    });
    
    const systemCategoryField = await db.collection('ip_assets').distinct('systemCategory', {
      $or: [
        { status: 'listed', isMinted: true },
        { status: 'minted', minted: true },
        { minted: true, isPublic: true }
      ]
    });
    
    // Merge and dedupe categories
    const categories = [...new Set([...categoryField, ...systemCategoryField])].filter(Boolean);

    // Get popular tags (combining tags and userTags fields)
    const tagsAggregation = await db.collection('ip_assets').aggregate([
      { $match: { 
        $or: [
          { status: 'listed', isMinted: true },
          { status: 'minted', minted: true },
          { minted: true, isPublic: true }
        ]
      }},
      { $project: { allTags: { $setUnion: [{ $ifNull: ['$tags', []] }, { $ifNull: ['$userTags', []] }] } } },
      { $unwind: '$allTags' },
      { $group: { _id: '$allTags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]).toArray();
    
    const popularTags = tagsAggregation;

    return NextResponse.json({
      success: true,
      ipAssets,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit)
      },
      filters: {
        categories: categories.filter(Boolean),
        popularTags: popularTags.map(t => ({ tag: t._id, count: t.count }))
      }
    });

  } catch (error) {
    console.error('IP Library API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}
