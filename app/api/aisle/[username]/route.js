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

export async function GET(request, { params }) {
  try {
    const { username } = await params;
    
    if (!username) {
      return NextResponse.json(
        { success: false, error: 'Username is required' },
        { status: 400 }
      );
    }
    
    const { db } = await connectToDatabase();
    
    console.log(`🛒 Aisle API: Looking up creator "${username}"`);
    
    // Find creator by username (case-insensitive)
    const creator = await db.collection('users').findOne({
      $or: [
        { username: username },
        { username: new RegExp(`^${username}$`, 'i') }
      ]
    });
    
    if (!creator) {
      console.log(`❌ Creator not found: ${username}`);
      return NextResponse.json(
        { success: false, error: 'Creator not found' },
        { status: 404 }
      );
    }
    
    console.log(`✅ Found creator: ${creator.username || creator.name} (id: ${creator.id || creator._id})`);
    
    // Get creator's ID for product lookup
    const creatorId = creator.id || creator._id?.toString();
    
    // Find creator's products (public and active)
    const products = await db.collection('products')
      .find({
        $or: [
          { userId: creatorId },
          { creatorId: creatorId },
          { ownerUsername: username }
        ],
        isPublic: true,
        status: { $in: ['active', 'live'] }
      })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();
    
    console.log(`✅ Found ${products.length} products for creator ${username}`);
    
    // Find creator's IP assets
    const ipAssets = await db.collection('ip_assets')
      .find({
        $or: [
          { ownerUsername: username },
          { userId: creatorId }
        ]
      })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();
    
    console.log(`✅ Found ${ipAssets.length} IP assets for creator ${username}`);
    
    // Normalize all documents
    const normalizedCreator = normalizeId(creator);
    const normalizedProducts = products.map(normalizeId);
    const normalizedIpAssets = ipAssets.map(normalizeId);
    
    // Get or create aisle settings
    const aisleSettings = creator.aisleSettings || {
      theme: 'default',
      accentColor: '#3b82f6',
      showBanner: true,
      showBio: true,
      showSocials: true,
      defaultSort: 'newest',
      collections: []
    };

    return NextResponse.json({
      success: true,
      creator: {
        id: normalizedCreator.id,
        username: normalizedCreator.username,
        name: normalizedCreator.name || normalizedCreator.username,
        displayName: normalizedCreator.displayName || normalizedCreator.name || normalizedCreator.username,
        bio: normalizedCreator.bio || '',
        avatar: normalizedCreator.avatar || normalizedCreator.avatarUrl,
        banner: normalizedCreator.banner || normalizedCreator.bannerUrl,
        membershipTier: normalizedCreator.membershipTier,
        socials: normalizedCreator.socials || {},
        aisleSettings: aisleSettings,
        stats: {
          totalProducts: products.length,
          totalIP: ipAssets.length,
          totalSales: products.reduce((sum, p) => sum + (p.sales || p.salesCount || 0), 0)
        }
      },
      products: normalizedProducts,
      ipAssets: normalizedIpAssets,
      collections: aisleSettings.collections || []
    });
    
  } catch (error) {
    console.error('❌ Aisle API Error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
