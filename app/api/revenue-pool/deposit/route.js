import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient, getTransactionParams, waitForConfirmation } from '@/lib/algorand';

// USDC Asset ID on Algorand Testnet
const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || '10458941');

/**
 * POST /api/revenue-pool/deposit
 * Create deposit transaction group (USDC transfer + app call)
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { senderAddress, appId, amount } = body;

    if (!senderAddress || !appId || !amount) {
      return NextResponse.json({ 
        error: 'senderAddress, appId, and amount are required' 
      }, { status: 400 });
    }

    // Validate address
    if (!algosdk.isValidAddress(senderAddress)) {
      return NextResponse.json({ error: 'Invalid Algorand address' }, { status: 400 });
    }

    const suggestedParams = await getTransactionParams();
    const appAddress = algosdk.getApplicationAddress(appId);

    // Transaction 1: USDC transfer to app
    const usdcTransferTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
      sender: senderAddress,
      receiver: appAddress,
      amount: amount, // Amount in micro-USDC (6 decimals)
      assetIndex: USDC_ASSET_ID,
      suggestedParams
    });

    // Transaction 2: App call to record deposit
    const depositAppCallTxn = algosdk.makeApplicationNoOpTxnFromObject({
      sender: senderAddress,
      suggestedParams,
      appIndex: appId,
      appArgs: [
        new Uint8Array(Buffer.from('deposit'))
      ],
      foreignAssets: [USDC_ASSET_ID]
    });

    // Group the transactions
    algosdk.assignGroupID([usdcTransferTxn, depositAppCallTxn]);

    // Encode transactions for signing
    const txn1Bytes = algosdk.encodeUnsignedTransaction(usdcTransferTxn);
    const txn2Bytes = algosdk.encodeUnsignedTransaction(depositAppCallTxn);

    return NextResponse.json({
      success: true,
      transactions: [
        Buffer.from(txn1Bytes).toString('base64'),
        Buffer.from(txn2Bytes).toString('base64')
      ],
      groupId: Buffer.from(usdcTransferTxn.group).toString('base64'),
      message: 'Sign both transactions to deposit USDC to the Revenue Pool'
    });

  } catch (error) {
    console.error('Error creating deposit transaction:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to create deposit transaction'
    }, { status: 500 });
  }
}

/**
 * PUT /api/revenue-pool/deposit
 * Submit signed deposit transaction group
 */
export async function PUT(request) {
  try {
    const body = await request.json();
    const { signedTxns } = body;

    if (!signedTxns || signedTxns.length !== 2) {
      return NextResponse.json({ 
        error: 'signedTxns array with 2 transactions is required' 
      }, { status: 400 });
    }

    // Decode signed transactions
    const signedTxnBytes = signedTxns.map(txn => 
      new Uint8Array(Buffer.from(txn, 'base64'))
    );

    // Submit transaction group
    const algodClient = getAlgodClient();
    const { txid } = await algodClient.sendRawTransaction(signedTxnBytes).do();
    
    console.log('Deposit transaction submitted:', txid);

    // Wait for confirmation
    await waitForConfirmation(txid, 10);

    return NextResponse.json({
      success: true,
      txId: txid,
      message: 'USDC deposited to Revenue Pool successfully!'
    });

  } catch (error) {
    console.error('Error depositing to Revenue Pool:', error);
    return NextResponse.json({ 
      error: error.message || 'Failed to deposit to Revenue Pool'
    }, { status: 500 });
  }
}
