import { NextResponse } from 'next/server';
import { getDatabase, normalizeId, normalizeIds } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const db = await getDatabase();
    
    // DIAGNOSTIC LOGGING: Check total collection counts
    const creatorCount = await db.collection('users').countDocuments();
    const productCount = await db.collection('products').countDocuments();
    const publicProductCount = await db.collection('products').countDocuments({ 
      isPublic: true
    });
    const activePublicProductCount = await db.collection('products').countDocuments({ 
      isPublic: true,
      status: { $in: ['active', 'live'] }
    });
    
    console.log('📊 SHOWROOM DATABASE STATS:', {
      totalCreators: creatorCount,
      totalProducts: productCount,
      publicProducts: publicProductCount,
      activePublicProducts: activePublicProductCount
    });

    // QUERY 1: Featured creators (users with membership tiers)
    const creators = await db.collection('users')
      .find({ 
        membershipTier: { $exists: true, $ne: null },
        username: { $exists: true }
      })
      .limit(50)
      .toArray();
    
    console.log(`✅ Found ${creators.length} featured creators with membership tiers`);

    // QUERY 2: ALL public products (no creator filter - anyone can sell)
    // Try multiple status conditions to catch all products
    let products = await db.collection('products')
      .find({ 
        isPublic: true,
        status: { $in: ['active', 'live'] }
      })
      .limit(100)
      .toArray();
    
    // If no products found with status filter, try without it
    if (products.length === 0) {
      console.log('⚠️ No products with status filter, trying isPublic only...');
      products = await db.collection('products')
        .find({ isPublic: true })
        .limit(100)
        .toArray();
    }
    
    // If still no products, get all products for debugging
    if (products.length === 0) {
      console.log('⚠️ No public products found, checking sample product structure...');
      const sampleProduct = await db.collection('products').findOne({});
      if (sampleProduct) {
        console.log('📋 Sample product structure:', {
          hasId: !!sampleProduct.id,
          has_Id: !!sampleProduct._id,
          isPublic: sampleProduct.isPublic,
          status: sampleProduct.status,
          keys: Object.keys(sampleProduct).slice(0, 10)
        });
      } else {
        console.log('❌ Products collection is empty');
      }
    }
    
    console.log(`✅ Found ${products.length} public products for showroom`);

    // Normalize IDs before returning to frontend
    const normalizedCreators = creators.map(c => normalizeId({
      id: c.id,
      username: c.username,
      name: c.name,
      avatar: c.avatar,
      bio: c.bio,
      membershipTier: c.membershipTier,
      ...c
    }));
    
    const normalizedProducts = products.map(p => normalizeId({
      id: p.id,
      title: p.title || p.name,
      name: p.title || p.name,
      imageUrl: p.imageUrl,
      price: p.price,
      userId: p.userId,
      status: p.status,
      isPublic: p.isPublic,
      salesCount: p.salesCount || 0,
      baseProduct: p.baseProduct || p.catalogProductName,
      ...p
    }));

    return NextResponse.json({ 
      success: true,
      creators: normalizedCreators,
      products: normalizedProducts,
      stats: {
        totalCreators: creatorCount,
        totalProducts: productCount,
        publicProducts: publicProductCount,
        activePublicProducts: activePublicProductCount,
        displayingCreators: normalizedCreators.length,
        displayingProducts: normalizedProducts.length
      }
    });
    
  } catch (error) {
    console.error('❌ SHOWROOM API ERROR:', error);
    return NextResponse.json({ 
      success: false, 
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}
