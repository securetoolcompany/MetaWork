import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const { username } = params;

  try {
    const { db } = await connectToDatabase();
    
    // 1. Fetch Creator Profile
    const creator = await db.collection('users').findOne(
        { username: username },
        { projection: { password: 0, email: 0 } } // Exclude sensitive data
    );

    if (!creator) {
      return NextResponse.json({ error: 'Creator not found' }, { status: 404 });
    }

    // 2. Fetch Creator's Products (Mock or Real)
    // Assuming products collection has ownerId matching creator.id
    // If you don't have products seeded yet, this will just return empty array
    const products = await db.collection('products')
        .find({ ownerId: creator.id, status: 'live' })
        .limit(20)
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
        }
      },
      products: products
    });

  } catch (error) {
    console.error('Aisle API Error:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
