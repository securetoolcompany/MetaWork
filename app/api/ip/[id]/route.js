import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const { db } = await connectToDatabase();

    // 1. Join IP with Revenue Pool (Blockchain Data)
    const results = await db.collection('ip_assets').aggregate([
      { 
        $match: { 
          $or: [
            { id: id }, 
            { revenueTokenAssetId: parseInt(id) || -1 } 
          ] 
        } 
      },
      {
        $lookup: {
          from: 'revenue_pools',
          localField: 'id', 
          foreignField: 'ipAssetId', 
          as: 'revenuePool'
        }
      },
      { $unwind: { path: '$revenuePool', preserveNullAndEmptyArrays: true } }
    ]).toArray();

    const ipAsset = results[0];

    if (!ipAsset) {
      return NextResponse.json({ error: 'IP asset not found' }, { status: 404 });
    }

    // 2. Auth Logic: Determine if the visitor is the owner
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.substring(7);
    let isOwner = false;

    if (token) {
      try {
        const decoded = verifyToken(token);
        if (decoded?.userId === ipAsset.ownerId) {
          isOwner = true;
        }
      } catch (e) { /* Invalid token, proceed as guest */ }
    }

    // 3. Data Integrity: BigInt to String conversion for JSON safety
    if (ipAsset.revenueTokenAssetId) ipAsset.revenueTokenAssetId = String(ipAsset.revenueTokenAssetId);
    if (ipAsset.revenuePool?.appId) ipAsset.revenuePool.appId = String(ipAsset.revenuePool.appId);

    // 4. Usage Stats: Fetch history and products linked to this IP
    const [ownershipHistory, products] = await Promise.all([
      db.collection('ip_ownership_history').find({ ipAssetId: String(ipAsset.id) }).toArray(),
      db.collection('products').find({ ipAssetId: String(ipAsset.id) }).toArray()
    ]);

    // Attach stats directly to the object for "Stats Galore"
    ipAsset.usageCount = products.length;
    ipAsset.earnings = ipAsset.revenuePool?.accumulatedRevenue || 0;

    return NextResponse.json({
      success: true,
      ipAsset,
      ownershipHistory,
      products,
      isOwner // Gatekeeper state for 'Claim' button visibility
    });

  } catch (error) {
    console.error("GET IP Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}