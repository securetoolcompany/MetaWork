import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

/**
 * GET /api/products/[id]
 * Fetch a single product by ID
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    
    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Product ID is required' },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();
    
    // Find product by id field (not MongoDB _id)
    const product = await db.collection('products').findOne({ id: id });
    
    if (!product) {
      return NextResponse.json(
        { success: false, error: 'Product not found' },
        { status: 404 }
      );
    }

    // Optionally fetch creator info
    let creator = null;
    if (product.userId) {
      creator = await db.collection('users').findOne(
        { id: product.userId },
        { projection: { password: 0 } }
      );
    }

    // Fetch related products (same category or by same creator)
    const relatedProducts = await db.collection('products')
      .find({
        id: { $ne: product.id },
        $or: [
          { userId: product.userId },
          { categories: { $in: product.categories || [] } }
        ],
        isPublic: true,
        status: { $in: ['active', 'live'] }
      })
      .limit(4)
      .toArray();

    return NextResponse.json({
      success: true,
      product: {
        ...product,
        _id: product._id?.toString()
      },
      creator: creator ? {
        id: creator.id,
        username: creator.username,
        name: creator.name,
        avatar: creator.avatar,
        bio: creator.bio
      } : null,
      relatedProducts: relatedProducts.map(p => ({
        id: p.id,
        title: p.title || p.name,
        name: p.title || p.name,
        price: p.price,
        imageUrl: p.imageUrl
      }))
    });

  } catch (error) {
    console.error('Product API Error:', error);
    return NextResponse.json(
      { success: false, error: 'Server Error' },
      { status: 500 }
    );
  }
}
