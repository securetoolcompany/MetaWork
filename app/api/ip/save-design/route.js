import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

/**
 * POST /api/ip/save-design
 * Save a design from Product Creator as an Unlisted IP asset
 * User can later mint it via My IP page to list it
 */
export async function POST(request) {
  try {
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
        { error: 'Invalid token', code: 'INVALID_TOKEN' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      name,
      description,
      category,
      systemCategory,  // NEW: System category (artwork, logo, pattern, etc.)
      tags,
      userTags,        // NEW: User-defined tags array
      imageUrl,        // Design preview image URL
      thumbnailUrl,
      licensingFee,    // Suggested licensing fee
      edmDesignData,   // Printful EDM design data (placements, template_id, etc.)
      printfulProductId,
      printfulTemplateId
    } = body;

    // Validate required fields
    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Design name is required' },
        { status: 400 }
      );
    }
    
    // Validate systemCategory against allowed values
    const allowedCategories = ['artwork', 'logo', 'pattern', 'typography', 'photography', 'illustration', 'other'];
    const validCategory = systemCategory && allowedCategories.includes(systemCategory.toLowerCase()) 
      ? systemCategory.toLowerCase() 
      : (category && allowedCategories.includes(category.toLowerCase()) ? category.toLowerCase() : 'artwork');

    // Normalize user tags
    const normalizedUserTags = Array.isArray(userTags) 
      ? userTags.map(t => String(t).trim().toLowerCase()).filter(Boolean)
      : (Array.isArray(tags) ? tags.map(t => String(t).trim().toLowerCase()).filter(Boolean) : []);

    const { db } = await connectToDatabase();

    // Get user's wallet address
    const user = await db.collection('users').findOne({ id: decoded.userId });
    const ownerWallet = user?.walletAddress || null;

    const ipAssetId = uuidv4();
    const now = new Date();

    const ipAsset = {
      id: ipAssetId,
      ownerId: decoded.userId,
      ownerWallet,
      name: name.trim(),
      description: description?.trim() || '',
      
      // Category system
      category: validCategory,           // Legacy field for backwards compatibility
      systemCategory: validCategory,     // NEW: Explicit system category
      tags: normalizedUserTags,          // Legacy field for backwards compatibility
      userTags: normalizedUserTags,      // NEW: Explicit user tags
      
      imageUrl: imageUrl || null,
      thumbnailUrl: thumbnailUrl || imageUrl || null,
      
      // Status: Unlisted until minted
      status: 'unlisted',
      isMinted: false,
      isLicensable: false,
      
      // Licensing (set when minted)
      licensingFee: parseFloat(licensingFee) || 2.50,
      pricingModel: 'per-use',
      
      // Blockchain refs (set when minted)
      nftAssetId: null,
      revenuePoolAppId: null,
      revenueTokenAssetId: null,
      
      // Source info
      sourceType: 'edm_design',
      edmDesignData: edmDesignData || null,
      printfulProductId: printfulProductId || null,
      printfulTemplateId: printfulTemplateId || null,
      
      // Stats
      usageCount: 0,
      totalRevenue: 0,
      
      createdAt: now,
      updatedAt: now
    };

    await db.collection('ip_assets').insertOne(ipAsset);

    return NextResponse.json({
      success: true,
      ipAsset,
      message: 'Design saved as Unlisted IP. Go to My IP to mint and list it.'
    });

  } catch (error) {
    console.error('Save Design API Error:', error);
    return NextResponse.json(
      { error: 'Internal server error', message: error.message },
      { status: 500 }
    );
  }
}
