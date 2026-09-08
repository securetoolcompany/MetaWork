// app/api/community/use-my-ip/route.js

import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const owner = searchParams.get('owner') || '';
    const limit = parseInt(searchParams.get('limit') || '100');

    if (!owner) {
      return NextResponse.json(
        { success: false, error: 'Owner parameter is required' },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    // 1) Find IP assets owned by this user
    const ownedIpAssets = await db
      .collection('ip_assets')
      .find({ ownerId: owner })
      .project({ _id: 1, id: 1 })
      .toArray();

    const ownedIpIds = ownedIpAssets.map((ip) => {
      const rawId = ip.id ?? ip._id;
      return typeof rawId === 'object' && rawId?.toString
        ? rawId.toString()
        : String(rawId);
    });

    // If no owned IP, nothing to show
    if (ownedIpIds.length === 0) {
      return NextResponse.json({
        success: true,
        products: [],
        ipAssets: [],
        meta: { ownedIpCount: 0 },
      });
    }

    // 2) Find products that use those IPs via licensedIPs / selectedIPs
    const productFilter = {
      isDraft: { $ne: true },
      status: { $ne: 'draft' },
      $or: [
        { showroomListed: true },
        { status: { $in: ['live', 'active'] } },
        { isPublic: true },
      ],
      $or: [
        // Any licensed IP whose ownerId is the given owner
        { 'licensedIPs.ownerId': owner },
        { 'selectedIPs.ownerId': owner },
        // Or whose ipId is one of the owner’s IP ids
        { 'licensedIPs.ipId': { $in: ownedIpIds } },
        { 'selectedIPs.ipId': { $in: ownedIpIds } },
      ],
    };

    const communityProducts = await db
      .collection('products')
      .find(productFilter)
      .limit(limit)
      .toArray();

    // 3) Filter out products where creatorId/userId === owner (keep only community)
    const filteredProducts = communityProducts.filter((p) => {
      const creatorId = p.creatorId || p.userId;
      const creatorStr =
        typeof creatorId === 'object' && creatorId?.toString
          ? creatorId.toString()
          : String(creatorId || '');
      const ownerStr = String(owner);
      return creatorStr && creatorStr !== ownerStr;
    });

    // 4) Normalize IDs
    const normalizedProducts = filteredProducts.map((p) => ({
      ...p,
      id:
        typeof p._id === 'object' && p._id?.toString
          ? p._id.toString()
          : p.id || String(p._id || ''),
    }));

    return NextResponse.json({
      success: true,
      products: normalizedProducts,
      ipAssets: [], // extend later for template IP
      meta: {
        ownedIpCount: ownedIpIds.length,
        communityProductCount: normalizedProducts.length,
      },
    });
  } catch (error) {
    console.error('Community use-my-ip API error:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error', message: error.message },
      { status: 500 }
    );
  }
}