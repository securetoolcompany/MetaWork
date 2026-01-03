import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';
// 1. Import the verification library (Step 1 file)
import { fetchPrintfulTemplate, verifyTemplateAssets } from '@/lib/printful-verify-design';

const MAX_CATEGORIES = parseInt(process.env.MAX_CATEGORIES_PER_PRODUCT || '3');

/**
 * POST /api/metawork/products/create-from-edm
 * Create or update a MetaWork product from EDM design data
 * REQUIRES authenticated user (wallet session)
 */
export async function POST(request) {
  try {
    // --- AUTHENTICATION ---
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

    // --- PARSE BODY ---
    const body = await request.json();
    const {
      productId,              // Optional: existing product ID
      externalProductId,
      printfulTemplateId,
      catalogProductId,
      catalogProductName,
      catalogVariantIds,
      placements,
      title,
      description,
      price,
      categories,
      tags,
      ipUsages,               // Claims from frontend
      baseProductCost,
      adminMarkup
    } = body;

    // --- VALIDATION ---
    if (!externalProductId || !title || price === undefined || price === null) {
      return NextResponse.json(
        { error: 'Missing required fields: externalProductId, title, and price are required' },
        { status: 400 }
      );
    }

    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice) || numericPrice < 0) {
      return NextResponse.json(
        { error: 'Invalid price: must be a positive number' },
        { status: 400 }
      );
    }

    // Validate categories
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

    // Normalize tags
    const normalizedTags = Array.isArray(tags)
      ? [...new Set(tags.filter(t => typeof t === 'string' && t.trim()).map(t => t.trim().toLowerCase()))]
      : [];

    // --- NORMALIZE IP USAGES (Before Verification) ---
    // We clean up the input array before sending it to the verification logic
    let currentIPUsages = Array.isArray(ipUsages)
      ? ipUsages.map(usage => ({
          ipAssetId: usage.ipAssetId,
          name: usage.name || 'IP Asset',
          licensingFee: parseFloat(usage.licensingFee) || 0,
          quantity: parseInt(usage.quantity) || 1,
          imageUrl: usage.imageUrl || null
        }))
      : [];

    // --- STEP 2: SERVER-SIDE VERIFICATION ---
    let verificationStatus = 'unverified';
    
    // Only verify if we have a template ID to check against
    if (printfulTemplateId) {
      console.log(`[Product Save] Verifying Printful Template: ${printfulTemplateId}`);
      try {
        // Fetch real data from Printful
        const templateData = await fetchPrintfulTemplate(
          process.env.PRINTFUL_ACCESS_TOKEN, 
          printfulTemplateId
        );

        if (templateData) {
          // Compare Real Data vs User Claims
          const verification = verifyTemplateAssets(templateData, currentIPUsages);
          
          console.log('[Product Save] Verification Result:', verification);

          // OVERRIDE: Use the verified list (e.g., if design is empty, this clears the bill)
          currentIPUsages = verification.verifiedIPs;
          
          if (verification.isModified) {
            verificationStatus = 'corrected_by_server';
          } else {
            verificationStatus = 'verified';
          }
        }
      } catch (verifyError) {
        console.error('[Product Save] Warning: Verification failed (API Error).', verifyError);
        verificationStatus = 'verification_failed';
      }
    }

    // Calculate Final Licensing Cost based on VERIFIED usage
    const totalLicensingFee = currentIPUsages.reduce((sum, ip) => sum + (ip.licensingFee || 0), 0);
    const safeBaseCost = baseProductCost !== undefined ? parseFloat(baseProductCost) : 0;
    const safeAdminMarkup = adminMarkup !== undefined ? parseFloat(adminMarkup) : 0;
    
    // Calculate Total Production Cost (stored for analytics/margins)
    const totalProductionCost = safeBaseCost + totalLicensingFee;


    // --- DATABASE OPERATIONS ---
    const { db } = await connectToDatabase();
    const now = new Date();

    // UPDATE EXISTING PRODUCT
    if (productId) {
      const existingProduct = await db.collection('products').findOne({ id: productId });
      
      if (!existingProduct) {
        return NextResponse.json(
          { error: 'Product not found', code: 'NOT_FOUND' },
          { status: 404 }
        );
      }

      if (existingProduct.userId !== decoded.userId) {
        return NextResponse.json(
          { error: 'You do not own this product', code: 'FORBIDDEN' },
          { status: 403 }
        );
      }

      const updateData = {
        title,
        description: description || '',
        price: numericPrice,
        categories: normalizedCategories,
        tags: normalizedTags,
        designs: placements || existingProduct.designs,
        catalogVariantIds: catalogVariantIds || existingProduct.catalogVariantIds,
        printfulTemplateId: printfulTemplateId || existingProduct.printfulTemplateId,
        catalogProductName: catalogProductName || existingProduct.catalogProductName,
        
        // Use Verified Data
        ipUsages: currentIPUsages,
        baseProductCost: safeBaseCost,
        adminMarkup: safeAdminMarkup,
        totalProductionCost, // Added field
        verificationStatus,  // Added field
        
        updatedAt: now
      };

      await db.collection('products').updateOne(
        { id: productId },
        { $set: updateData }
      );

      return NextResponse.json({
        success: true,
        productId,
        updated: true,
        verificationStatus,
        message: verificationStatus === 'corrected_by_server' 
          ? 'Product updated (Bill corrected by server)' 
          : 'Product updated successfully'
      });
    }

    // CREATE NEW PRODUCT
    const newProductId = uuidv4();
    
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
      description: description || '',
      price: numericPrice,
      categories: normalizedCategories,
      tags: normalizedTags,
      
      // Use Verified Data
      ipUsages: currentIPUsages,
      baseProductCost: safeBaseCost,
      adminMarkup: safeAdminMarkup,
      totalProductionCost, // Added field
      verificationStatus,  // Added field
      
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

    return NextResponse.json({
      success: true,
      productId: newProductId,
      updated: false,
      verificationStatus,
      message: verificationStatus === 'corrected_by_server' 
        ? 'Product created (Bill corrected by server)' 
        : 'Product created successfully'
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
