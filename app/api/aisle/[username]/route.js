import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';


export const dynamic = 'force-dynamic';


export async function GET(request, { params }) {
  const { username } = await params;
  
  try {
    console.log('🔍 Aisle API: Looking for username:', username);
    
    const { db } = await connectToDatabase();
    
    // 1. Fetch Creator Profile by username
    const creator = await db.collection('users').findOne(
      { username: username },
      { projection: { password: 0 } }
    );
    
    console.log('👤 Found creator:', creator ? creator.username : 'NOT FOUND');
    
    if (!creator) {
      console.log('❌ Creator not found for username:', username);
      return NextResponse.json({ 
        success: false,
        error: 'Creator not found' 
      }, { status: 404 });
    }
    
// 2. Fetch Creator's Products using MongoDB _id (not custom id field)
const creatorObjectId = creator._id.toString();
console.log('🔍 Looking for products with userId:', creatorObjectId);

const products = await db.collection('products')
  .find({ 
    userId: creatorObjectId,  // ← Use _id, not custom id field
    status: { $in: ['active', 'live'] }
  })
  .toArray();

console.log(`📦 Found ${products.length} products for ${creator.username}`);

    
    // 3. Fetch Creator's IP Assets using username
    const ipAssets = await db.collection('ip_assets')
      .find({ 
        ownerUsername: username,
        status: { $in: ['unminted', 'active'] }
      })
      .sort({ createdAt: -1 })
      .toArray();
    
    console.log('🎨 Found IP assets:', ipAssets.length);
    
    return NextResponse.json({
      success: true,
      creator: {
        id: creator.id,
        name: creator.name,
        username: creator.username,
        email: creator.email,
        bio: creator.bio,
        avatar: creator.avatar,
        banner: creator.banner,
        aisleSettings: creator.aisleSettings || {
          theme: 'dark-professional',
          accentColor: '#3b82f6',
          productsPerRow: 4,
          cardStyle: 'modern',
          adSettings: { sidebar: true },
          defaultSort: 'newest',
          allowReviews: true,
          showSalesCounter: false
        },
        collections: creator.collections || [],
        verified: creator.membershipTier === 'pro',
        stats: {
          followers: 0
        },
        tagline: creator.bio ? creator.bio.substring(0, 100) : ''
      },
      products: products.map(p => ({
  id: p._id.toString(),  // ← Use _id as id for frontend
  _id: p._id.toString(), // ← Keep _id for compatibility
  title: p.title,
  description: p.description,
  price: p.price,
  imageUrl: p.imageUrl || p.thumbnailUrl || 'https://placehold.co/600x600/1a1a2e/e94560?text=Product',
  thumbnailUrl: p.thumbnailUrl || p.imageUrl || 'https://placehold.co/600x600/1a1a2e/e94560?text=Product',
  status: p.status,
  isPublic: p.isPublic,
  salesCount: p.sales || p.salesCount || 0,
  categories: p.categories || [],
  createdAt: p.createdAt
})),
      ipAssets: ipAssets.map(asset => ({
        _id: asset._id.toString(),
        title: asset.title,
        description: asset.description || '',
        imageUrl: asset.imageUrl,
        cloudinaryPublicId: asset.cloudinaryPublicId,
        collection: asset.collection || 'default',
        tags: asset.tags || [],
        categories: asset.categories || [],
        status: asset.status,
        createdAt: asset.createdAt
      }))
    });
  } catch (error) {
    console.error('❌ Aisle API Error:', error);
    return NextResponse.json({ 
      success: false,
      error: 'Server Error', 
      details: error.message 
    }, { status: 500 });
  }
}
