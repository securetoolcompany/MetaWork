import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient, getTransactionParams, waitForConfirmation } from '@/lib/algorand';
import { connectToDatabase } from '@/lib/mongodb';
import { safeJson } from '@/lib/utils';

export async function POST(request) {
  try {
    const body = await request.json();
    const { userAddress, ipId } = body;

    if (!userAddress || !ipId) {
      return NextResponse.json({ error: 'userAddress and ipId are required' }, { status: 400 });
    }

    if (!algosdk.isValidAddress(userAddress)) {
      return NextResponse.json({ error: 'Invalid Algorand address' }, { status: 400 });
    }

    const { db } = await connectToDatabase();
    const ip = await db.collection('ip_assets').findOne({ id: ipId });
    if (!ip) {
      return NextResponse.json({ error: 'IP asset not found' }, { status: 404 });
    }

    const revenueTokenId = Number(ip.revenueTokenAssetId || ip.revenueTokenId);
    const revenuePoolAppId = Number(ip.revenuePoolAppId);

    if (!revenueTokenId || isNaN(revenueTokenId)) {
      return NextResponse.json({ error: 'Invalid Revenue Token ID' }, { status: 400 });
    }
    if (!revenuePoolAppId || isNaN(revenuePoolAppId)) {
      return NextResponse.json({ error: 'Invalid Pool App ID' }, { status: 400 });
    }

    const stakeholder = ip.stakeholders?.find(s => 
      s.address.toLowerCase() === userAddress.toLowerCase()
    );
    if (!stakeholder) {
      return NextResponse.json({ error: 'User is not a stakeholder of this IP' }, { status: 403 });
    }

    const totalTokens = 100;
    const allocatedTokens = Math.floor((stakeholder.percentage / 100) * totalTokens);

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

    const suggestedParams = await getTransactionParams();

    // Box Name Logic: "stk_" + Decoded Public Key (32 bytes)
    const decodedAddress = algosdk.decodeAddress(userAddress);
    const boxName = new Uint8Array(Buffer.concat([
      Buffer.from('stk_'),
      decodedAddress.publicKey
    ]));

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

export async function PUT(request) {
  try {
    const body = await request.json();
    const { signedTxn } = body;
    if (!signedTxn) return NextResponse.json({ error: 'signedTxn is required' }, { status: 400 });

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
    return NextResponse.json({ error: error.message || 'Failed to claim tokens' }, { status: 500 });
  }
}