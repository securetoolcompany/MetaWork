import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient, getTransactionParams, waitForConfirmation } from '@/lib/algorand';
import { GLOBAL_POOL_APP_ID, getProductBoxKey } from '@/lib/revenue-pool-utils';

const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || '10458941');

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const userAddress = searchParams.get('userAddress');

    if (!productId || !userAddress) {
      return NextResponse.json({ 
        error: 'productId and userAddress are required' 
      }, { status: 400 });
    }

    const algodClient = getAlgodClient();

    // 1. Read Product Box (Global Stats)
    // Layout: [0:8]NFT [8:16]RevToken [16:48]Creator [48:56]TotalDeposited [56:64]CumulativeIndex
    const productBoxName = getProductBoxKey(productId);
    const productBox = await algodClient.getApplicationBoxByName(GLOBAL_POOL_APP_ID, productBoxName).do();
    const prodData = Buffer.from(productBox.value);

    const revenueTokenId = Number(prodData.readBigUInt64BE(8));
    const totalDeposited = Number(prodData.readBigUInt64BE(48));
    const cumulativeIndex = Number(prodData.readBigUInt64BE(56));

    // 2. Read User Claim Box (to find what they have already claimed)
    // Key: "clm_" + productId + userAddress
    let userIndex = 0;
    try {
        const userBoxKey = new Uint8Array(Buffer.concat([
            Buffer.from("clm_"),
            Buffer.from(productId),
            algosdk.decodeAddress(userAddress).publicKey
        ]));
        const userBox = await algodClient.getApplicationBoxByName(GLOBAL_POOL_APP_ID, userBoxKey).do();
        userIndex = Number(Buffer.from(userBox.value).readBigUInt64BE(0));
    } catch(e) {
        // User box doesn't exist yet, implies index 0
    }

    // 3. Get User Token Balance
    let userTokenBalance = 0;
    if (revenueTokenId > 0) {
      try {
        const accountInfo = await algodClient.accountInformation(userAddress).do();
        const asset = accountInfo.assets?.find(a => a['asset-id'] === revenueTokenId);
        if (asset) userTokenBalance = asset.amount || 0;
      } catch (err) {}
    }

    // 4. Calculate Claimable
    // Formula from contract: ((GlobalIndex - UserIndex) * Balance) / ScalingFactor
    // Scaling Factor is 1,000,000
    const pendingRewards = Math.floor( ((cumulativeIndex - userIndex) * userTokenBalance) / 1000000 );

    return NextResponse.json({
      success: true,
      appId: GLOBAL_POOL_APP_ID,
      productId,
      revenueTokenId,
      pool: {
        totalDeposited,
        totalDepositedFormatted: (totalDeposited / 1000000).toFixed(2),
      },
      user: {
        address: userAddress,
        tokenBalance: userTokenBalance,
        claimableAmount: pendingRewards,
        claimableFormatted: (pendingRewards / 1000000).toFixed(2)
      }
    });

  } catch (error) {
    console.error('Error getting claim info:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to get claim info'
    }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { claimerAddress, productId, amount, userTokenBalance } = body;

    if (!claimerAddress || !productId) {
      return NextResponse.json({ error: 'claimerAddress and productId required' }, { status: 400 });
    }

    if (!algosdk.isValidAddress(claimerAddress)) {
      return NextResponse.json({ error: 'Invalid Algorand address' }, { status: 400 });
    }

    const suggestedParams = await getTransactionParams();

    // Create claim transaction calling 'claim_revenue'
    // Logic: Requires Box Ref for Product + Box Ref for User Claim
    const userBoxKey = new Uint8Array(Buffer.concat([
        Buffer.from("clm_"),
        Buffer.from(productId),
        algosdk.decodeAddress(claimerAddress).publicKey
    ]));

    const claimTxn = algosdk.makeApplicationNoOpTxnFromObject({
      sender: claimerAddress,
      suggestedParams,
      appIndex: GLOBAL_POOL_APP_ID,
      appArgs: [
        new Uint8Array(Buffer.from('claim_revenue')),
        new Uint8Array(Buffer.from(productId))
      ],
      foreignAssets: [USDC_ASSET_ID],
      boxes: [
          { appIndex: GLOBAL_POOL_APP_ID, name: getProductBoxKey(productId) },
          { appIndex: GLOBAL_POOL_APP_ID, name: userBoxKey }
      ]
    });

    const txnBytes = algosdk.encodeUnsignedTransaction(claimTxn);
    const txnBase64 = Buffer.from(txnBytes).toString('base64');

    return NextResponse.json({
      success: true,
      transaction: txnBase64,
      txnId: claimTxn.txID(),
      message: 'Sign this transaction to claim your USDC'
    });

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

    if (!signedTxn) {
      return NextResponse.json({ error: 'signedTxn is required' }, { status: 400 });
    }

    const signedTxnBytes = new Uint8Array(Buffer.from(signedTxn, 'base64'));

    const algodClient = getAlgodClient();
    const { txid } = await algodClient.sendRawTransaction(signedTxnBytes).do();

    console.log('Claim transaction submitted:', txid);
    await waitForConfirmation(txid, 10);

    return NextResponse.json({
      success: true,
      txId: txid,
      message: 'USDC claimed successfully!'
    });

  } catch (error) {
    console.error('Error claiming from Revenue Pool:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to claim from Revenue Pool'
    }, { status: 500 });
  }
}