import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient } from '@/lib/algorand';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { safeJson } from '@/lib/utils';

/**
 * POST /api/ip/repair-tokens
 * Repair missing revenue token IDs by querying on-chain pool state
 */
export async function POST(request) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;
    
    if (!token) {
      return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
    }
    
    const user = verifyToken(token);
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { db } = await connectToDatabase();
    const algodClient = getAlgodClient();

    // Find all IPs with missing or zero token IDs but have a pool app ID
    const ipsToRepair = await db.collection('ip_assets').find({
      owner: user.id,
      revenuePoolAppId: { $exists: true, $ne: null },
      $or: [
        { revenueTokenAssetId: { $exists: false } },
        { revenueTokenAssetId: null },
        { revenueTokenAssetId: 0 },
        { revenueTokenId: { $exists: false } },
        { revenueTokenId: null },
        { revenueTokenId: 0 }
      ]
    }).toArray();

    console.log(`[repair-tokens] Found ${ipsToRepair.length} IPs to repair for user ${user.id}`);

    const repaired = [];
    const failed = [];

    for (const ip of ipsToRepair) {
      try {
        const poolAppId = Number(ip.revenuePoolAppId);
        console.log(`[repair-tokens] Checking pool ${poolAppId} for IP "${ip.name}"`);
        
        // Get pool app info
        const appInfo = await algodClient.getApplicationByID(poolAppId).do();
        const globalState = appInfo.params?.['global-state'] || [];
        
        let revenueTokenId = null;
        
        // Search for token ID in global state
        for (const item of globalState) {
          const key = Buffer.from(item.key, 'base64').toString();
          console.log(`[repair-tokens] Pool ${poolAppId} key: ${key}, uint: ${item.value.uint}`);
          
          if (key === 'rev_token_id' || key === 'token_id' || key === 'asset_id') {
            const tokenId = Number(item.value.uint);
            if (tokenId > 0) {
              revenueTokenId = tokenId;
              break;
            }
          }
        }
        
        if (revenueTokenId && revenueTokenId > 0) {
          // Update the database
          await db.collection('ip_assets').updateOne(
            { id: ip.id },
            { 
              $set: { 
                revenueTokenAssetId: revenueTokenId,
                revenueTokenId: revenueTokenId
              }
            }
          );
          
          console.log(`[repair-tokens] Repaired IP "${ip.name}" with token ID ${revenueTokenId}`);
          repaired.push({
            ipId: ip.id,
            ipName: ip.name,
            poolAppId,
            revenueTokenId
          });
        } else {
          console.log(`[repair-tokens] No token ID found in pool ${poolAppId} for IP "${ip.name}"`);
          failed.push({
            ipId: ip.id,
            ipName: ip.name,
            poolAppId,
            reason: 'No token ID found in pool state'
          });
        }
      } catch (err) {
        console.error(`[repair-tokens] Error repairing IP "${ip.name}":`, err.message);
        failed.push({
          ipId: ip.id,
          ipName: ip.name,
          poolAppId: ip.revenuePoolAppId,
          reason: err.message
        });
      }
    }

    return NextResponse.json(safeJson({
      success: true,
      totalFound: ipsToRepair.length,
      repaired: repaired.length,
      failed: failed.length,
      repairedIPs: repaired,
      failedIPs: failed
    }));

  } catch (error) {
    console.error('[repair-tokens] Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to repair tokens'
    }, { status: 500 });
  }
}
