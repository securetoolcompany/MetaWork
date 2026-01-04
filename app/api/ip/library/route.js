import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/**
 * GET /api/ip/library
 * Get global IP library with filters for Category AND Creator
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const creator = searchParams.get('creator') || ''; // New creator filter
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

    const query = {
      $or: [
        { status: 'listed', isMinted: true },
        { status: 'minted', minted: true },
        { minted: true, isPublic: true },
        { status: 'active', isPublic: true }
      ]
    };

    if (excludeOwner && currentUserId) {
      query.ownerId = { $ne: currentUserId };
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { ownerName: { $regex: search, $options: 'i' } } // Also search creator name
      ];
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    // Filter by Creator
    if (creator && creator !== 'all') {
      query.ownerName = creator;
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

    // Get filters: Categories and Creators
    const categories = await db.collection('ip_assets').distinct('category', query);
    
    // Get distinct creators (owners) for the dropdown
    const creators = await db.collection('ip_assets').distinct('ownerName', {
       // We use the base query (public/listed) but ignore specific filters to populate the full list
       $or: [
        { status: 'listed', isMinted: true },
        { status: 'minted', minted: true },
        { minted: true, isPublic: true },
        { status: 'active', isPublic: true }
      ]
    });
    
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
        creators: creators.filter(Boolean).sort(), // Return list of creators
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
