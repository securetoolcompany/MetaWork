import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient, getTransactionParams } from '@/lib/algorand';
import { connectToDatabase } from '@/lib/mongodb';
import { safeJson } from '@/lib/utils';

/**
 * GET /api/revenue-tokens/claimable
 * Get claimable revenue tokens for a user
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userAddress = searchParams.get('userAddress');

    if (!userAddress) {
      return NextResponse.json({ error: 'userAddress is required' }, { status: 400 });
    }

    console.log('[claimable] Searching for wallet:', userAddress);

    const { db } = await connectToDatabase();

    // Find all IPs where user is a stakeholder and has revenue tokens
    // Use case-insensitive regex for address matching
    // Support both field names: revenueTokenId (old) and revenueTokenAssetId (new)
    const addressRegex = new RegExp('^' + userAddress + '$', 'i');
    const ips = await db.collection('ip_assets').find({
      'stakeholders.address': { $regex: addressRegex },
      $or: [
        { revenueTokenId: { $exists: true, $ne: null } },
        { revenueTokenAssetId: { $exists: true, $ne: null } }
      ]
    }).toArray();

    console.log('[claimable] Found IPs with revenue tokens:', ips.length);

    // Also log all IPs where user is stakeholder (for debugging)
    const allStakeholderIPs = await db.collection('ip_assets').find({
      'stakeholders.address': { $regex: addressRegex }
    }).toArray();
    console.log('[claimable] Total IPs where user is stakeholder:', allStakeholderIPs.length);
    
    // Debug: Show what token IDs exist
    for (const ip of allStakeholderIPs) {
      const tokenId = ip.revenueTokenAssetId ?? ip.revenueTokenId;
      console.log(`[claimable] IP "${ip.name}" (${ip.id}): tokenId=${tokenId}, status=${ip.status}`);
    }

    const algodClient = getAlgodClient();
    
    // Check user's account for opted-in assets
    let userAssets = [];
    try {
      const accountInfo = await algodClient.accountInformation(userAddress).do();
      userAssets = accountInfo.assets || [];
      console.log('[claimable] User has', userAssets.length, 'opted-in assets');
    } catch (err) {
      console.log('[claimable] Could not fetch user assets:', err.message);
    }

    const claimableTokens = [];

    for (const ip of ips) {
      // Case-insensitive stakeholder matching
      const stakeholder = ip.stakeholders?.find(s => 
        s.address.toLowerCase() === userAddress.toLowerCase()
      );
      
      console.log('[claimable] Stakeholder match for', ip.name, ':', stakeholder ? `${stakeholder.percentage}%` : 'NOT FOUND');
      
      if (!stakeholder) continue;

      // Get revenue token ID (support both field names) and convert to Number
      const revenueTokenId = Number(ip.revenueTokenAssetId ?? ip.revenueTokenId);
      if (!revenueTokenId && revenueTokenId !== 0) {
        console.log('[claimable] No token ID for IP:', ip.name);
        continue;
      }
      
      // Skip if token ID is 0 (invalid/not set)
      if (revenueTokenId === 0) {
        console.log('[claimable] Token ID is 0 (not set) for IP:', ip.name);
        continue;
      }

      // Check if user has opted in to this token
      const userAsset = userAssets.find(a => Number(a['asset-id']) === revenueTokenId);
      const hasOptedIn = !!userAsset;
      
      // Check if user already has tokens (already claimed) - convert BigInt to Number
      const existingBalance = userAsset ? Number(userAsset.amount) : 0;
      
      // Calculate claimable amount
      const totalTokens = 100; // 100 tokens = 100%
      const allocatedTokens = Math.floor((stakeholder.percentage / 100) * totalTokens);
      const claimableAmount = allocatedTokens - existingBalance;

      console.log('[claimable] Token', revenueTokenId, ': allocated=', allocatedTokens, 'existing=', existingBalance, 'claimable=', claimableAmount, 'optedIn=', hasOptedIn);

      // Show ALL tokens where user is stakeholder (not just those with claimableAmount > 0)
      claimableTokens.push({
        ipId: ip.id,
        ipName: ip.name,
        ipImage: ip.imageUrl || ip.image,
        revenueTokenId: Number(revenueTokenId),
        revenuePoolAppId: Number(ip.revenuePoolAppId),
        stakeholderPercentage: Number(stakeholder.percentage),
        allocatedTokens: Number(allocatedTokens),
        existingBalance: Number(existingBalance),
        claimableAmount: Math.max(0, Number(claimableAmount)),
        hasOptedIn,
        needsOptIn: !hasOptedIn
      });
    }

    console.log('[claimable] Returning', claimableTokens.length, 'claimable tokens');

    // Use safeJson to ensure no BigInt values in response
    return NextResponse.json(safeJson({
      success: true,
      userAddress,
      claimableTokens,
      totalClaimable: claimableTokens.reduce((sum, t) => sum + t.claimableAmount, 0)
    }));

  } catch (error) {
    console.error('[claimable] Error:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to fetch claimable tokens'
    }, { status: 500 });
  }
}

/**
 * POST /api/revenue-tokens/opt-in
 * Create opt-in transaction for a revenue token
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { userAddress, revenueTokenId } = body;

    if (!userAddress || !revenueTokenId) {
      return NextResponse.json({ 
        error: 'userAddress and revenueTokenId are required' 
      }, { status: 400 });
    }

    if (!algosdk.isValidAddress(userAddress)) {
      return NextResponse.json({ error: 'Invalid Algorand address' }, { status: 400 });
    }

    const suggestedParams = await getTransactionParams();

    // Create opt-in transaction (0-amount transfer to self)
    const optInTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
      sender: userAddress,
      receiver: userAddress,
      amount: 0,
      assetIndex: Number(revenueTokenId),
      suggestedParams
    });

    const txnBytes = algosdk.encodeUnsignedTransaction(optInTxn);
    const txnBase64 = Buffer.from(txnBytes).toString('base64');

    return NextResponse.json(safeJson({
      success: true,
      transaction: txnBase64,
      txnId: optInTxn.txID(),
      message: 'Sign this transaction to opt-in to the revenue token'
    }));

  } catch (error) {
    console.error('Error creating opt-in transaction:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to create opt-in transaction'
    }, { status: 500 });
  }
}
