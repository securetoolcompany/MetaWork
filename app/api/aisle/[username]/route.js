import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  // FIX: Await params (Next.js 15+ requirement)
  const { username } = await params;
  
  try {
    const { db } = await connectToDatabase();
    
    // 1. Fetch Creator Profile
    // Search by username OR by user ID (wallet address)
    const creator = await db.collection('users').findOne(
      { 
        $or: [
          { username: username },
          { _id: username }, // Updated: use _id instead of id
          { userId: username } // Just in case
        ]
      },
      { projection: { password: 0, email: 0 } }
    );
    
    if (!creator) {
      return NextResponse.json({ error: 'Creator not found' }, { status: 404 });
    }
    
    // 2. Fetch Creator's Products
    const products = await db.collection('products')
      .find({ 
        $or: [
          { userId: creator._id }, // Updated: use _id
          { ownerId: creator._id }
        ],
        status: { $ne: 'deleted' }
      })
      .limit(50)
      .toArray();
    
    return NextResponse.json({
      success: true,
      creator: {
        ...creator,
        // Ensure default settings if missing
        aisleSettings: creator.aisleSettings || {
          theme: 'dark-professional',
          accentColor: '#3b82f6',
          adSettings: {}
        },
        collections: creator.collections || []
      },
      products: products.map(p => ({
        ...p,
        id: p._id.toString(),
        imageUrl: p.imageUrl || p.thumbnailUrl || '/placeholder.png'
      }))
    });
  } catch (error) {
    console.error('Aisle API Error:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
