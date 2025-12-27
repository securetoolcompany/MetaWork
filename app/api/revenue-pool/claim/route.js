import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient, getTransactionParams, waitForConfirmation } from '@/lib/algorand';

// USDC Asset ID on Algorand Testnet
const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || '10458941');

/**
 * GET /api/revenue-pool/claim
 * Get claim information for a user
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const appId = searchParams.get('appId');
    const userAddress = searchParams.get('userAddress');

    if (!appId || !userAddress) {
      return NextResponse.json({ 
        error: 'appId and userAddress are required' 
      }, { status: 400 });
    }

    const algodClient = getAlgodClient();

    // Get app global state
    const appInfo = await algodClient.getApplicationByID(parseInt(appId)).do();
    const globalState = appInfo.params['global-state'] || [];

    let totalDeposited = 0;
    let totalClaimed = 0;
    let revenueTokenId = 0;
    let ipId = '';

    for (const item of globalState) {
      const key = Buffer.from(item.key, 'base64').toString();
      if (key === 'total_deposited') {
        totalDeposited = item.value.uint || 0;
      } else if (key === 'total_claimed') {
        totalClaimed = item.value.uint || 0;
      } else if (key === 'rev_token_id') {
        revenueTokenId = item.value.uint || 0;
      } else if (key === 'ip_id') {
        ipId = Buffer.from(item.value.bytes, 'base64').toString();
      }
    }

    const poolBalance = totalDeposited - totalClaimed;

    // Get user's revenue token balance
    let userTokenBalance = 0;
    if (revenueTokenId > 0) {
      try {
        const accountInfo = await algodClient.accountInformation(userAddress).do();
        const asset = accountInfo.assets?.find(a => a['asset-id'] === revenueTokenId);
        if (asset) {
          userTokenBalance = asset.amount || 0;
        }
      } catch (err) {
        console.log('Could not get user token balance:', err.message);
      }
    }

    // Calculate user's share (100 tokens = 100%)
    const userSharePercentage = userTokenBalance; // Each token = 1%
    const userShareAmount = Math.floor((poolBalance * userTokenBalance) / 100);

    return NextResponse.json({
      success: true,
      appId: parseInt(appId),
      ipId,
      revenueTokenId,
      pool: {
        totalDeposited,
        totalClaimed,
        balance: poolBalance,
        // Format for display (USDC has 6 decimals)
        totalDepositedFormatted: (totalDeposited / 1000000).toFixed(2),
        totalClaimedFormatted: (totalClaimed / 1000000).toFixed(2),
        balanceFormatted: (poolBalance / 1000000).toFixed(2)
      },
      user: {
        address: userAddress,
        tokenBalance: userTokenBalance,
        sharePercentage: userSharePercentage,
        claimableAmount: userShareAmount,
        claimableFormatted: (userShareAmount / 1000000).toFixed(2)
      }
    });

  } catch (error) {
    console.error('Error getting claim info:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to get claim info'
    }, { status: 500 });
  }
}

/**
 * POST /api/revenue-pool/claim
 * Create claim transaction
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { claimerAddress, appId, amount, userTokenBalance } = body;

    if (!claimerAddress || !appId || !amount || userTokenBalance === undefined) {
      return NextResponse.json({ 
        error: 'claimerAddress, appId, amount, and userTokenBalance are required' 
      }, { status: 400 });
    }

    // Validate address
    if (!algosdk.isValidAddress(claimerAddress)) {
      return NextResponse.json({ error: 'Invalid Algorand address' }, { status: 400 });
    }

    const suggestedParams = await getTransactionParams();

    // Create claim transaction
    const claimTxn = algosdk.makeApplicationNoOpTxnFromObject({
      sender: claimerAddress,
      suggestedParams,
      appIndex: appId,
      appArgs: [
        new Uint8Array(Buffer.from('claim')),
        algosdk.encodeUint64(amount),
        algosdk.encodeUint64(userTokenBalance)
      ],
      foreignAssets: [USDC_ASSET_ID]
    });

    // Encode transaction for signing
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

/**
 * PUT /api/revenue-pool/claim
 * Submit signed claim transaction
 */
export async function PUT(request) {
  try {
    const body = await request.json();
    const { signedTxn } = body;

    if (!signedTxn) {
      return NextResponse.json({ error: 'signedTxn is required' }, { status: 400 });
    }

    // Decode signed transaction
    const signedTxnBytes = new Uint8Array(Buffer.from(signedTxn, 'base64'));

    // Submit transaction
    const algodClient = getAlgodClient();
    const { txid } = await algodClient.sendRawTransaction(signedTxnBytes).do();
    
    console.log('Claim transaction submitted:', txid);

    // Wait for confirmation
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
