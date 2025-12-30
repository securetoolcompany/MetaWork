import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { connectToDatabase } from '@/lib/mongodb';
import { safeJson } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function getLocalClient() {
  return new algosdk.Algodv2(
    process.env.ALGOD_TOKEN || '', 
    process.env.ALGOD_SERVER || 'https://testnet-api.algonode.cloud', 
    process.env.ALGOD_PORT || ''
  );
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userAddress = searchParams.get('userAddress');

    if (!userAddress) return NextResponse.json({ error: 'userAddress is required' }, { status: 400 });

    const { db } = await connectToDatabase();

    // 1. Fetch relevant IPs (Owner or Stakeholder)
    const userRegex = new RegExp(`^${userAddress}$`, 'i');
    const ips = await db.collection('ip_assets').find({
      $and: [
        { revenuePoolAppId: { $exists: true, $ne: null } },
        {
          $or: [
            { 'stakeholders.address': { $regex: userRegex } },
            { ownerWallet: { $regex: userRegex } }
          ]
        }
      ]
    }).toArray();

    const algodClient = getLocalClient();

    // 2. Fetch User's Wallet Assets
    let userAssets = [];
    try {
      const accountInfo = await algodClient.accountInformation(userAddress).do();
      userAssets = accountInfo.assets || [];
    } catch (err) {
      console.error('Failed to fetch account info:', err.message);
    }

    const claimableTokens = [];

    for (const ip of ips) {
      let revenueTokenId = Number(ip.revenueTokenAssetId || ip.revenueTokenId);

      // --- SELF-HEALING LOGIC START ---
      // Verify DB Token ID against Chain if pool exists
      if (ip.revenuePoolAppId) {
        try {
           // If we don't have an ID, or if we have one but the user doesn't seem to have it...
           // Let's check the TRUTH on the blockchain.
           const userHasAsset = userAssets.some(a => Number(a['asset-id']) === revenueTokenId);

           if (!revenueTokenId || !userHasAsset) {
             const appInfo = await algodClient.getApplicationByID(Number(ip.revenuePoolAppId)).do();
             const globalState = appInfo.params?.['global-state'] || [];
             const idItem = globalState.find(k => Buffer.from(k.key, 'base64').toString() === 'rev_token_id');

             if (idItem?.value?.uint) {
               const realId = Number(idItem.value.uint);

               // If DB is wrong, update it!
               if (realId !== revenueTokenId) {
                 console.log(`[Auto-Fix] IP ${ip.name}: Updating Token ID ${revenueTokenId} -> ${realId}`);
                 await db.collection('ip_assets').updateOne({ _id: ip._id }, { $set: { revenueTokenAssetId: realId, revenueTokenId: realId } });
                 revenueTokenId = realId; // Use the real ID for the rest of this request
               }
             }
           }
        } catch (e) { console.error(`Self-heal failed for ${ip.name}:`, e.message); }
      }
      // --- SELF-HEALING LOGIC END ---

      if (!revenueTokenId) continue;

      const stakeholder = ip.stakeholders?.find(s => 
        s.address && s.address.toLowerCase() === userAddress.toLowerCase()
      );

      if (!stakeholder) continue;

      // 3. Match Logic
      const userAsset = userAssets.find(a => Number(a['asset-id']) === revenueTokenId);
      const hasOptedIn = !!userAsset;

      const existingBalance = userAsset ? Number(userAsset.amount) : 0;

      // Calculate Claimable (Basis Points Logic: Percentage * 100 * 10000 Scale)
      // Standard: 100 Tokens = 100,000,000 micro-units
      // Allocation: (Percentage / 100) * 100,000,000
      // Since percentage is stored as 0-100 float:
      const totalSupplyMicro = 100000000; // 100 Tokens * 10^6
      const allocatedMicro = Math.floor((Number(stakeholder.percentage) / 100) * totalSupplyMicro);

      const claimableAmount = Math.max(0, allocatedMicro - existingBalance);

      // Format for UI (Display as "Tokens", not micro-units)
      const displayClaimable = (claimableAmount / 1000000).toLocaleString(undefined, { maximumFractionDigits: 6 });
      const displayAllocated = (allocatedMicro / 1000000).toLocaleString(undefined, { maximumFractionDigits: 6 });
      const displayBalance = (existingBalance / 1000000).toLocaleString(undefined, { maximumFractionDigits: 6 });

      claimableTokens.push({
        ipId: ip.id,
        ipName: ip.name,
        imageUrl: ip.imageUrl || ip.image,
        revenueTokenId,
        revenuePoolAppId: Number(ip.revenuePoolAppId),
        stakeholderPercentage: Number(stakeholder.percentage),
        allocatedTokens: displayAllocated,
        existingBalance: displayBalance,
        claimableAmount: displayClaimable, // String for UI
        rawClaimable: claimableAmount,     // Number for Logic
        hasOptedIn,
        needsOptIn: !hasOptedIn
      });
    }

    return NextResponse.json(safeJson({
      success: true,
      items: claimableTokens,
      claimableTokens // Legacy support
    }));

  } catch (error) {
    console.error('GET Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userAddress, revenueTokenId } = body;

    if (!userAddress || !revenueTokenId) return NextResponse.json({ error: 'Missing requirements' }, { status: 400 });

    const algodClient = getLocalClient();
    const suggestedParams = await algodClient.getTransactionParams().do();

    const optInTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
      sender: userAddress,
      receiver: userAddress,
      amount: 0,
      assetIndex: Number(revenueTokenId),
      suggestedParams
    });

    const txnBase64 = Buffer.from(algosdk.encodeUnsignedTransaction(optInTxn)).toString('base64');
    return NextResponse.json(safeJson({ success: true, transaction: txnBase64 }));

  } catch (error) {
    console.error('POST Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}