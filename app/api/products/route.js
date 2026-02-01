import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    // 1. Authenticate
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { db } = await connectToDatabase();

    // 2. Fetch User's Products
    const products = await db.collection('products')
      .find({ 
        userId: decoded.userId, // Ensure we fetch by userId (or ownerId depending on your schema)
        status: { $ne: 'deleted' } 
      })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      products: products.map(p => ({
        ...p,
        id: p._id.toString(), // Ensure ID is string for frontend
        // Fallbacks for display
        imageUrl: p.imageUrl || p.thumbnailUrl || '/placeholder.png',
        name: p.name || p.title || 'Untitled Product'
      }))
    });

  } catch (error) {
    console.error('Fetch Products Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
