import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient, getTransactionParams, waitForConfirmation } from '@/lib/algorand';
import { connectToDatabase } from '@/lib/mongodb';
import { safeJson } from '@/lib/utils';

/**
 * POST /api/revenue-tokens/claim
 * Create transaction to claim revenue tokens FROM THE POOL after opt-in
 * The pool holds all tokens and distributes based on allocation
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { userAddress, ipId } = body;

    if (!userAddress || !ipId) {
      return NextResponse.json({ 
        error: 'userAddress and ipId are required' 
      }, { status: 400 });
    }

    if (!algosdk.isValidAddress(userAddress)) {
      return NextResponse.json({ error: 'Invalid Algorand address' }, { status: 400 });
    }

    const { db } = await connectToDatabase();

    // Get IP asset
    const ip = await db.collection('ip_assets').findOne({ id: ipId });
    if (!ip) {
      return NextResponse.json({ error: 'IP asset not found' }, { status: 404 });
    }

    // Support both field names: revenueTokenId (old) and revenueTokenAssetId (new)
    const revenueTokenId = Number(ip.revenueTokenAssetId || ip.revenueTokenId);
    if (!revenueTokenId) {
      return NextResponse.json({ error: 'IP has no revenue token' }, { status: 400 });
    }

    const revenuePoolAppId = Number(ip.revenuePoolAppId);
    if (!revenuePoolAppId) {
      return NextResponse.json({ error: 'IP has no revenue pool' }, { status: 400 });
    }

    // Find stakeholder allocation - case-insensitive matching
    const stakeholder = ip.stakeholders?.find(s => 
      s.address.toLowerCase() === userAddress.toLowerCase()
    );
    if (!stakeholder) {
      return NextResponse.json({ error: 'User is not a stakeholder of this IP' }, { status: 403 });
    }

    // Calculate tokens allocated
    const totalTokens = 100;
    const allocatedTokens = Math.floor((stakeholder.percentage / 100) * totalTokens);

    // Check if user has opted in to the revenue token
    const algodClient = getAlgodClient();
    const accountInfo = await algodClient.accountInformation(userAddress).do();
    const hasOptedIn = accountInfo.assets?.some(a => Number(a['asset-id']) === revenueTokenId);

    if (!hasOptedIn) {
      return NextResponse.json(safeJson({ 
        error: 'You must opt-in to the revenue token first',
        needsOptIn: true,
        revenueTokenId,
        revenuePoolAppId
      }), { status: 400 });
    }

    // Check existing token balance - convert BigInt to Number
    const userAsset = accountInfo.assets?.find(a => Number(a['asset-id']) === revenueTokenId);
    const existingBalance = userAsset ? Number(userAsset.amount) : 0;
    const tokensToTransfer = allocatedTokens - existingBalance;

    if (tokensToTransfer <= 0) {
      return NextResponse.json(safeJson({ 
        error: 'All allocated tokens already claimed',
        allocatedTokens,
        existingBalance
      }), { status: 400 });
    }

    // Create the claim_tokens transaction to call the pool contract
    const suggestedParams = await getTransactionParams();

    // The user calls the pool's claim_tokens function
    // Use proper box reference with stk_ prefix
    const boxName = new Uint8Array(Buffer.from(`stk_${userAddress}`));
    
    const claimTokensTxn = algosdk.makeApplicationNoOpTxnFromObject({
      sender: userAddress,
      suggestedParams,
      appIndex: revenuePoolAppId,
      appArgs: [
        new Uint8Array(Buffer.from('claim_tokens'))
      ],
      foreignAssets: [revenueTokenId],
      boxes: [
        { appIndex: revenuePoolAppId, name: boxName }
      ]
    });

    const txnBytes = algosdk.encodeUnsignedTransaction(claimTokensTxn);
    const txnBase64 = Buffer.from(txnBytes).toString('base64');

    return NextResponse.json(safeJson({
      success: true,
      transaction: txnBase64,
      txnId: claimTokensTxn.txID(),
      claimInfo: {
        ipId: ip.id,
        ipName: ip.name,
        revenueTokenId,
        revenuePoolAppId,
        tokensToTransfer,
        allocatedTokens,
        existingBalance
      },
      message: 'Sign this transaction to claim your revenue tokens from the pool'
    }));

  } catch (error) {
    console.error('Error creating claim transaction:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to create claim transaction'
    }, { status: 500 });
  }
}

/**
 * PUT /api/revenue-tokens/claim
 * Submit signed token claim transaction
 */
export async function PUT(request) {
  try {
    const body = await request.json();
    const { signedTxn } = body;

    if (!signedTxn) {
      return NextResponse.json({ error: 'signedTxn is required' }, { status: 400 });
    }

    const signedTxnBytes = new Uint8Array(Buffer.from(signedTxn, 'base64'));
    const algodClient = getAlgodClient();
    const { txid } = await algodClient.sendRawTransaction(signedTxnBytes).do();
    
    await waitForConfirmation(txid, 10);

    return NextResponse.json(safeJson({
      success: true,
      txId: txid,
      message: 'Revenue tokens claimed successfully from the pool!'
    }));

  } catch (error) {
    console.error('Error claiming tokens:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to claim tokens'
    }, { status: 500 });
  }
}
