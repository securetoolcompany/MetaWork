import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

// GET - Load user's aisle settings
export async function GET(request) {
  try {
    // Auth check
    const token = request.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    const { db } = await connectToDatabase();
    
    // Get user with their settings
    const user = await db.collection('users').findOne(
      { id: decoded.userId },
      { 
        projection: { 
          aisleSettings: 1, 
          name: 1, 
          username: 1,
          collections: 1
        } 
      }
    );
    
    if (!user) {
      return NextResponse.json({ 
        success: false, 
        error: 'User not found' 
      }, { status: 404 });
    }

    // Get user's products and IP assets
    const products = await db.collection('products')
      .find({ creatorId: decoded.userId })
      .toArray();
    
    const ipAssets = await db.collection('ipAssets')
      .find({ creatorId: decoded.userId })
      .toArray();
    
    return NextResponse.json({ 
      success: true, 
      aisleSettings: user.aisleSettings || {},
      collections: user.collections || [],
      products: products,
      ipAssets: ipAssets,
      user: {
        name: user.name,
        username: user.username
      }
    });
  } catch (error) {
    console.error('Aisle Settings GET Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Server Error' 
    }, { status: 500 });
  }
}

// POST - Save user's aisle settings
export async function POST(request) {
  try {
    // Auth check
    const token = request.cookies.get('auth_token')?.value;
    if (!token) {
      return NextResponse.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    const { aisleSettings, collections } = await request.json();
    
    const { db } = await connectToDatabase();
    
    // Update aisleSettings and collections for the user
    const result = await db.collection('users').updateOne(
      { id: decoded.userId },
      { 
        $set: { 
          aisleSettings: aisleSettings,
          collections: collections || [],
          updatedAt: new Date()
        }
      }
    );
    
    if (result.matchedCount === 0) {
      return NextResponse.json({ 
        success: false, 
        error: 'User not found' 
      }, { status: 404 });
    }
    
    return NextResponse.json({ 
      success: true, 
      aisleSettings: aisleSettings,
      collections: collections 
    });
  } catch (error) {
    console.error('Aisle Settings POST Error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Server Error' 
    }, { status: 500 });
  }
}

// PUT - Alternative save method (same as POST)
export async function PUT(request) {
  return POST(request);
}
