import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { db } = await connectToDatabase();
    
    // Query creators with membership tier
    const creators = await db.collection('users')
      .find({ 
        membershipTier: { $exists: true, $ne: null },
        username: { $exists: true }
      })
      .limit(50)
      .toArray();
    
    // Query active products
    const products = await db.collection('products')
      .find({ 
        status: { $in: ['active', 'live'] },
        isPublic: true
      })
      .limit(100)
      .toArray();
    
    return NextResponse.json({ 
      success: true, 
      creators: creators.map(c => ({
        id: c.id,
        username: c.username,
        name: c.name,
        avatar: c.avatar,
        bio: c.bio,
        membershipTier: c.membershipTier
      })),
      products: products.map(p => ({
        id: p.id,
        title: p.title,
        imageUrl: p.imageUrl,
        price: p.price,
        userId: p.userId
      }))
    });
  } catch (error) {
    console.error('Showroom API Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Server Error' 
    }, { status: 500 });
  }
}
