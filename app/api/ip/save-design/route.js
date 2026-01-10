import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';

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
      tags,
      imageUrl,
      thumbnailUrl,
      licensingFee,
      edmDesignData,
      printfulProductId,
      printfulTemplateId
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: 'Design name is required' }, { status: 400 });
    }

    // 1. Trigger Printful Mockup Generation (Background style - no polling)
    let mockupTaskId = null;
    if (printfulProductId && printfulTemplateId) {
      try {
        const createTaskResponse = await fetch(`https://api.printful.com/mockup-generator/create-task/${printfulProductId}`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.PRINTFUL_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            template_id: printfulTemplateId,
            format: 'jpg',
          }),
        });
        const taskData = await createTaskResponse.json();
        mockupTaskId = taskData.result?.task_key;
      } catch (e) {
        console.error('Failed to trigger background mockup:', e);
      }
    }

    const { db } = await connectToDatabase();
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
      category: category || 'artwork',
      tags: Array.isArray(tags) ? tags.map(t => t.trim().toLowerCase()) : [],
      imageUrl: imageUrl || null, 
      thumbnailUrl: thumbnailUrl || imageUrl || null,
      mockupTaskId, // Store the ID for automatic pulling later
      status: 'unlisted',
      isMinted: false,
      isLicensable: false,
      licensingFee: parseFloat(licensingFee) || 2.50,
      pricingModel: 'per-use',
      sourceType: 'edm_design',
      edmDesignData: edmDesignData || null,
      printfulProductId: printfulProductId || null,
      printfulTemplateId: printfulTemplateId || null,
      usageCount: 0,
      totalRevenue: 0,
      createdAt: now,
      updatedAt: now
    };

    await db.collection('ip_assets').insertOne(ipAsset);

    return NextResponse.json({
      success: true,
      ipAssetId,
      ipAsset,
      message: 'Design saved. Mockup is generating in the background.'
    });

  } catch (error) {
    console.error('Save Design API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}