import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient } from '@/lib/algorand';
import { connectToDatabase } from '@/lib/mongodb';
import { safeJson } from '@/lib/utils'; // Uses your uploaded utils.js

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const address = searchParams.get('address');

    if (!address || !algosdk.isValidAddress(address)) {
      return NextResponse.json({ error: 'Valid address required' }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    // 1. Find all IPs where this user is a stakeholder
    const ips = await db.collection('ip_assets').find({
      "stakeholders.address": { $regex: new RegExp(`^${address}$`, 'i') },
      revenuePoolAppId: { $exists: true, $ne: null }
    }).toArray();

    const algodClient = getAlgodClient();
    const claimableItems = [];

    // 2. Check each pool for claimable tokens
    for (const ip of ips) {
      try {
        // Force Number() conversion to avoid type mismatches
        const poolAppId = Number(ip.revenuePoolAppId);
        const revenueTokenId = Number(ip.revenueTokenAssetId || ip.revenueTokenId);

        if (!poolAppId || !revenueTokenId) continue;

        const stakeholder = ip.stakeholders.find(s => 
          s.address.toLowerCase() === address.toLowerCase()
        );

        if (!stakeholder) continue;

        // Calculate total allocation (simple percentage of 100 tokens)
        const totalAllocated = Math.floor((stakeholder.percentage / 100) * 100);

        // 3. Read "Claimed" amount from Smart Contract Box
        // Uses the correct "stk_" + PublicKey format
        const decodedAddress = algosdk.decodeAddress(address);
        const boxName = new Uint8Array(Buffer.concat([
          Buffer.from('stk_'),
          decodedAddress.publicKey
        ]));

        let alreadyClaimed = 0;

        try {
          const boxResponse = await algodClient.getApplicationBoxByName(poolAppId, boxName).do();

          // Decode safely. If the value is a BigInt, Number() converts it.
          // Since revenue tokens are usually small (0-100), this is safe from precision loss.
          if (boxResponse.value && boxResponse.value.length >= 8) {
             // 'safe' mode ensures it returns a Number if possible, or throws if too big for JS
             // We catch errors below, so this is safe.
             alreadyClaimed = Number(algosdk.decodeUint64(boxResponse.value.slice(0, 8), 'safe'));
          }
        } catch (e) {
          // Box not found means 0 claimed (or not initialized). This is normal.
          alreadyClaimed = 0;
        }

        // 4. Check user's current wallet balance
        let walletBalance = 0;
        try {
          const acctInfo = await algodClient.accountInformation(address).do();
          const asset = acctInfo.assets?.find(a => Number(a['asset-id']) === revenueTokenId);
          if (asset) walletBalance = Number(asset.amount);
        } catch (e) {
          // Ignore account info errors
        }

        // Calculate claimable amount
        // Math.max prevents negative numbers
        let claimableAmount = Math.max(0, totalAllocated - alreadyClaimed);

        claimableItems.push({
          ipId: ip.id,
          ipName: ip.name,
          imageUrl: ip.imageUrl,
          revenueTokenId,
          revenuePoolAppId: poolAppId,
          totalAllocated,
          alreadyClaimed,
          walletBalance,
          amount: claimableAmount, 
          canClaim: claimableAmount > 0
        });

      } catch (err) {
        console.error(`Error checking claimable for IP ${ip.id}:`, err);
        // Return error state for this item instead of crashing the whole request
        claimableItems.push({
          ipId: ip.id,
          ipName: ip.name,
          imageUrl: ip.imageUrl,
          error: "Failed to load pool data",
          amount: 0,
          canClaim: false
        });
      }
    }

    // safeJson converts any stray BigInts to strings before returning
    return NextResponse.json(safeJson({ items: claimableItems }));

  } catch (error) {
    console.error('Claimable API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}