import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient } from '@/lib/algorand';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { safeJson } from '@/lib/utils';

export async function POST(request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('auth_token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    if (!token) return NextResponse.json({ error: 'Authorization required' }, { status: 401 });

    const user = verifyToken(token);
    if (!user) return NextResponse.json({ error: 'Invalid token' }, { status: 401 });

    const { db } = await connectToDatabase();
    const algodClient = getAlgodClient();

    const ipsToRepair = await db.collection('ip_assets').find({
      $or: [{ ownerId: user.userId }, { owner: user.userId }],
      revenuePoolAppId: { $exists: true, $ne: null },
      $or: [
        { revenueTokenAssetId: { $exists: false } },
        { revenueTokenAssetId: null },
        { revenueTokenAssetId: 0 }
      ]
    }).toArray();

    const repaired = [];
    const failed = [];

    for (const ip of ipsToRepair) {
      const poolAppId = Number(ip.revenuePoolAppId);
      let revenueTokenId = null;
      let repairMethod = '';

      try {
        // Method 1: Global State
        try {
          const appInfo = await algodClient.getApplicationByID(poolAppId).do();
          const globalState = appInfo.params?.['global-state'] || [];
          for (const item of globalState) {
            const key = Buffer.from(item.key, 'base64').toString();
            if (['rev_token_id', 'token_id'].includes(key)) {
              const val = Number(item.value.uint);
              if (val > 0) { revenueTokenId = val; repairMethod = 'Global State'; break; }
            }
          }
        } catch (e) { /* Ignore */ }

        // Method 2: Created Assets
        if (!revenueTokenId) {
          try {
            const poolAddr = algosdk.getApplicationAddress(poolAppId);
            const acct = await algodClient.accountInformation(poolAddr).do();
            if (acct['created-assets']?.length > 0) {
              revenueTokenId = Number(acct['created-assets'][0].index);
              repairMethod = 'Created Assets';
            }
          } catch (e) { /* Ignore */ }
        }

        if (revenueTokenId && revenueTokenId > 0) {
          await db.collection('ip_assets').updateOne(
            { id: ip.id },
            { $set: { revenueTokenAssetId: revenueTokenId, revenueTokenId: revenueTokenId, status: 'minted' } }
          );
          repaired.push({ ipId: ip.id, revenueTokenId, method: repairMethod });
        } else {
          failed.push({ ipId: ip.id, reason: 'Token ID not found on-chain' });
        }
      } catch (err) {
        failed.push({ ipId: ip.id, reason: err.message });
      }
    }

    return NextResponse.json(safeJson({
      success: true,
      repairedCount: repaired.length,
      failedCount: failed.length,
      repaired,
      failed
    }));

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}