import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

const MAX_CATEGORIES = parseInt(process.env.MAX_CATEGORIES_PER_PRODUCT || '3');

/**
 * POST /api/metawork/products/create-from-edm
 * Create or update a MetaWork product from EDM design data
 * REQUIRES authenticated user (wallet session)
 */
export async function POST(request) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required', code: 'AUTH_REQUIRED' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json(
        { error: 'Invalid authentication token', code: 'INVALID_TOKEN' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      productId,              // Optional: existing product ID for "Edit in Creator"
      externalProductId,
      printfulTemplateId,
      catalogProductId,
      catalogProductName,     // Name of the blank product
      catalogVariantIds,
      placements,
      title,
      description,
      price,
      categories,
      systemCategory,         // NEW: Primary category from CATEGORY_ID_MAP
      tags,
      userTags,               // NEW: User-defined custom tags
      ipUsages,               // Array of { ipAssetId, name, licensingFee, quantity, imageUrl }
      baseProductCost,        // Cost of the blank product
      adminMarkup             // Admin markup amount
    } = body;

    // Validate required fields
    if (!externalProductId || !title || price === undefined || price === null) {
      return NextResponse.json(
        { error: 'Missing required fields: externalProductId, title, and price are required' },
        { status: 400 }
      );
    }

    // Validate price
    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      return NextResponse.json(
        { error: 'Invalid price: must be a positive number' },
        { status: 400 }
      );
    }

    // Validate categories constraint
    const normalizedCategories = Array.isArray(categories) 
      ? categories.filter(c => typeof c === 'string' && c.trim()).map(c => c.trim())
      : [];
    
    if (normalizedCategories.length > MAX_CATEGORIES) {
      return NextResponse.json(
        { 
          error: `Maximum ${MAX_CATEGORIES} categories allowed per product`,
          code: 'MAX_CATEGORIES_EXCEEDED',
          maxCategories: MAX_CATEGORIES,
          provided: normalizedCategories.length
        },
        { status: 400 }
      );
    }

    // Normalize tags (trim, dedupe) - support both 'tags' and 'userTags'
    const combinedTags = [...(tags || []), ...(userTags || [])];
    const normalizedTags = [...new Set(combinedTags.filter(t => typeof t === 'string' && t.trim()).map(t => t.trim().toLowerCase()))];
    
    // Determine systemCategory (primary category) - first category in the list
    const primaryCategory = systemCategory || (normalizedCategories.length > 0 ? normalizedCategories[0] : null);

    const { db } = await connectToDatabase();

    // Check if updating existing product
    if (productId) {
      const existingProduct = await db.collection('products').findOne({ id: productId });
      
      if (!existingProduct) {
        return NextResponse.json(
          { error: 'Product not found', code: 'NOT_FOUND' },
          { status: 404 }
        );
      }

      // Verify ownership
      if (existingProduct.userId !== decoded.userId) {
        return NextResponse.json(
          { error: 'You do not own this product', code: 'FORBIDDEN' },
          { status: 403 }
        );
      }

      // Update existing product
      const updateData = {
        title,
        name: title, // Alias for title
        description: description || '',
        price: numericPrice,
        categories: normalizedCategories,
        systemCategory: primaryCategory || existingProduct.systemCategory,
        tags: normalizedTags,
        userTags: normalizedTags,
        designs: placements || existingProduct.designs,
        catalogVariantIds: catalogVariantIds || existingProduct.catalogVariantIds,
        printfulTemplateId: printfulTemplateId || existingProduct.printfulTemplateId,
        catalogProductName: catalogProductName || existingProduct.catalogProductName,
        ipUsages: ipUsages || existingProduct.ipUsages || [],
        baseProductCost: baseProductCost !== undefined ? parseFloat(baseProductCost) : existingProduct.baseProductCost,
        adminMarkup: adminMarkup !== undefined ? parseFloat(adminMarkup) : existingProduct.adminMarkup,
        updatedAt: new Date()
      };

      await db.collection('products').updateOne(
        { id: productId },
        { $set: updateData }
      );

      return NextResponse.json({
        success: true,
        productId,
        updated: true,
        ipAssetId: existingProduct.ipAssetId,
        showroomListed: existingProduct.showroomListed
      });
    }

    // Create new product
    const newProductId = uuidv4();
    const now = new Date();
    
    // Normalize IP usages
    const normalizedIPUsages = Array.isArray(ipUsages)
      ? ipUsages.map(usage => ({
          ipAssetId: usage.ipAssetId,
          name: usage.name || 'IP Asset',
          licensingFee: parseFloat(usage.licensingFee) || 0,
          quantity: parseInt(usage.quantity) || 1,
          imageUrl: usage.imageUrl || null
        }))
      : [];

    const newProduct = {
      id: newProductId,
      userId: decoded.userId,
      externalProductId,
      printfulTemplateId: printfulTemplateId || null,
      catalogProductId: catalogProductId || null,
      catalogProductName: catalogProductName || null,
      catalogVariantIds: catalogVariantIds || [],
      designs: placements || [],
      title,
      name: title, // Alias for title
      description: description || '',
      price: numericPrice,
      
      // Category system
      categories: normalizedCategories,
      systemCategory: primaryCategory,   // NEW: Primary category
      tags: normalizedTags,
      userTags: normalizedTags,          // NEW: Keep both in sync
      
      ipUsages: normalizedIPUsages,
      baseProductCost: baseProductCost !== undefined ? parseFloat(baseProductCost) : 0,
      adminMarkup: adminMarkup !== undefined ? parseFloat(adminMarkup) : 0,
      minted: false,
      showroomListed: false,
      isPublic: false,
      status: 'draft',
      collections: [],
      ipAssetId: null,
      revenuePoolId: null,
      createdAt: now,
      updatedAt: now
    };

    await db.collection('products').insertOne(newProduct);

    // Note: IP minting can be triggered separately via /api/ip/mint-v2
    // For now, we just create the product record

    return NextResponse.json({
      success: true,
      productId: newProductId,
      updated: false,
      ipAssetId: null,
      showroomListed: false,
      message: 'Product created successfully. Use the mint endpoint to create IP assets.'
    });

  } catch (error) {
    console.error('Create Product API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}

/**
 * GET /api/metawork/products/create-from-edm
 * Get product by ID or list user's products
 */
export async function GET(request) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7) || request.cookies.get('auth_token')?.value;
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    const { db } = await connectToDatabase();

    if (productId) {
      // Get single product
      const product = await db.collection('products').findOne({
        id: productId,
        userId: decoded.userId
      });

      if (!product) {
        return NextResponse.json(
          { error: 'Product not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, product });
    }

    // List all user's products
    const products = await db.collection('products')
      .find({ userId: decoded.userId })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      products,
      totalCount: products.length
    });

  } catch (error) {
    console.error('Get Products API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}
