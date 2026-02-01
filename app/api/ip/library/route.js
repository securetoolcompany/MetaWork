import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const tags = searchParams.get('tags')?.split(',').filter(Boolean) || [];
    const limit = Math.min(parseInt(searchParams.get('limit') || '100'), 200);

    const { db } = await connectToDatabase();

    // Build query for public IP assets
    const query = {
      isPublic: true
    };

    // Search filter
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { name: searchRegex },
        { title: searchRegex },
        { description: searchRegex }
      ];
    }

    // Category filter (check both systemCategory AND category fields)
    if (category) {
      query.$or = query.$or || [];
      const categoryOr = [
        { systemCategory: category },
        { category: category }
      ];
      
      if (query.$or.length > 0) {
        // Merge with existing $or from search
        query.$and = [
          { $or: query.$or },
          { $or: categoryOr }
        ];
        delete query.$or;
      } else {
        query.$or = categoryOr;
      }
    }

    // Tags filter (check both userTags AND tags fields)
    if (tags.length > 0) {
      const tagsQuery = {
        $or: [
          { userTags: { $in: tags } },
          { tags: { $in: tags } }
        ]
      };
      
      if (query.$and) {
        query.$and.push(tagsQuery);
      } else if (query.$or) {
        query.$and = [{ $or: query.$or }, tagsQuery];
        delete query.$or;
      } else {
        query.$and = [tagsQuery];
      }
    }

    // Fetch IP assets
    const ipAssets = await db.collection('ip_assets')
      .find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();

    console.log(`📚 Found ${ipAssets.length} IP assets`);

    // Normalize IDs and clean up
const normalizedAssets = ipAssets.map(asset => {
  const id = asset.id || asset._id?.toString();
  const displayCategory = asset.systemCategory || asset.category;
  const displayTags = asset.userTags || asset.tags || [];
  
  // Handle owner identification - migrated assets use ownerUsername
  const ownerId = asset.ownerId || asset.userId || asset.ownerUsername;
  const ownerName = asset.ownerName || asset.ownerUsername;
  
  return {
    id,
    _id: asset._id?.toString(),
    name: asset.name || asset.title,
    title: asset.title || asset.name,
    description: asset.description,
    imageUrl: asset.imageUrl || asset.thumbnailUrl,
    thumbnailUrl: asset.thumbnailUrl || asset.imageUrl,
    category: displayCategory,
    systemCategory: displayCategory,
    tags: displayTags,
    userTags: displayTags,
    ownerId: ownerId,  // Ensure this is always populated
    userId: ownerId,   // Also set userId for compatibility
    ownerName: ownerName,
    ownerUsername: asset.ownerUsername,
    licensingFee: asset.licensingFee || asset.licenseFeeUsd || 0,
    status: asset.status,
    isPublic: asset.isPublic,
    minted: asset.minted || asset.isMinted,
    nftAssetId: asset.nftAssetId,
    createdAt: asset.createdAt
  };
});


    // Get available categories - check BOTH systemCategory and category fields
    const categoriesAgg = await db.collection('ip_assets').aggregate([
      { $match: { isPublic: true } },
      { $project: {
        allCategories: {
          $concatArrays: [
            // If systemCategory exists and is not null/empty, wrap in array
            { $cond: [
              { $and: [
                { $ifNull: ['$systemCategory', false] },
                { $ne: ['$systemCategory', ''] }
              ]},
              ['$systemCategory'],
              []
            ]},
            // If category exists and is not null/empty, wrap in array
            { $cond: [
              { $and: [
                { $ifNull: ['$category', false] },
                { $ne: ['$category', ''] }
              ]},
              ['$category'],
              []
            ]},
            // If categories array exists and has items, use it
            { $ifNull: ['$categories', []] }
          ]
        }
      }},
      { $unwind: { path: '$allCategories', preserveNullAndEmptyArrays: false } },
      { $group: { _id: '$allCategories' } },
      { $match: { _id: { $nin: [null, '', []] } } },
      { $sort: { _id: 1 } }
    ]).toArray();

    const availableCategories = categoriesAgg.map(c => c._id).filter(Boolean);

    console.log(`📁 Found ${availableCategories.length} unique categories:`, availableCategories);

    // Get popular tags
    const tagsAgg = await db.collection('ip_assets').aggregate([
      { $match: { isPublic: true } },
      { $project: {
        allTags: {
          $setUnion: [
            { $ifNull: ['$userTags', []] },
            { $ifNull: ['$tags', []] }
          ]
        }
      }},
      { $unwind: { path: '$allTags', preserveNullAndEmptyArrays: false } },
      { $group: { _id: '$allTags', count: { $sum: 1 } } },
      { $match: { _id: { $nin: [null, ''] } } },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]).toArray();

    const popularTags = tagsAgg.map(t => ({ tag: t._id, count: t.count }));

    console.log(`🏷️ Found ${popularTags.length} popular tags`);

    return NextResponse.json({
      success: true,
      ipAssets: normalizedAssets,
      filters: {
        categories: availableCategories,
        popularTags
      },
      stats: {
        totalDisplayed: normalizedAssets.length,
        searchTerm: search || null,
        categoryFilter: category || null,
        tagFilters: tags.length > 0 ? tags : null
      }
    });

  } catch (error) {
    console.error('IP Library API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch IP assets', message: error.message },
      { status: 500 }
    );
  }
}
