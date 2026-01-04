import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/ip/library
 * Get global IP library - listed/public IP from all creators
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const tags = searchParams.get('tags')?.split(',').filter(Boolean) || [];
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const excludeOwner = searchParams.get('excludeOwner'); 

    let currentUserId = null;
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (token) {
      try {
        const decoded = verifyToken(token);
        currentUserId = decoded?.userId;
      } catch (e) {}
    }

    const { db } = await connectToDatabase();

    // Query for available public IP
    const query = {
      $or: [
        { status: 'listed', isMinted: true },
        { status: 'minted', minted: true },
        { minted: true, isPublic: true },
        { status: 'active', isPublic: true } // Added: Include new 'active' public uploads
      ]
    };

    if (excludeOwner && currentUserId) {
      query.ownerId = { $ne: currentUserId };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (tags.length > 0) {
      query.tags = { $in: tags };
    }

    const totalCount = await db.collection('ip_assets').countDocuments(query);

    const ipAssets = await db.collection('ip_assets')
      .find(query)
      .sort({ usageCount: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    // Filters...
    const categories = await db.collection('ip_assets').distinct('category', query);
    
    // Simplification for tags to avoid complex aggregation on every call if not needed
    // (Keeping logic simple for now)
    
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
        popularTags: [] 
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
