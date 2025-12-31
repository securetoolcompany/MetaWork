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

function encodeUint64(num) {
  try {
    const n = BigInt(Math.floor(Number(num) || 0));
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(n);
    return new Uint8Array(buf);
  } catch (e) {
    return new Uint8Array(8); 
  }
}

export async function POST(request) {
  try {
    const { userAddress, ipId } = await request.json();
    if (!userAddress || !ipId) return NextResponse.json({ error: 'Missing data' }, { status: 400 });

    const { db } = await connectToDatabase();
    const ip = await db.collection('ip_assets').findOne({ id: ipId });
    if (!ip) return NextResponse.json({ error: 'IP not found' }, { status: 404 });

    const revenueTokenId = Number(ip.revenueTokenAssetId || ip.revenueTokenId);
    const revenuePoolAppId = Number(ip.revenuePoolAppId);
    const stakeholder = ip.stakeholders?.find(s => s.address?.toLowerCase() === userAddress.toLowerCase());

    if (!stakeholder) return NextResponse.json({ error: 'Not a stakeholder' }, { status: 403 });

    const algodClient = getLocalClient();
    const accountInfo = await algodClient.accountInformation(userAddress).do();
    const userAsset = accountInfo.assets?.find(a => Number(a['asset-id']) === revenueTokenId);

    // Check if Opt-In is needed
    const needsOptIn = !userAsset;
    const balance = userAsset ? Number(userAsset.amount) : 0;

    // Logic: 100 Total.
    const allocated = Math.floor(Number(stakeholder.percentage));
    const toTransfer = allocated - balance;

    if (toTransfer <= 0) return NextResponse.json({ error: 'Already claimed full allocation' }, { status: 400 });

    const params = await algodClient.getTransactionParams().do();
    const txns = [];

    // 1. Add Opt-In Transaction if needed
    if (needsOptIn) {
        const optInTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
            sender: userAddress,
            receiver: userAddress,
            amount: 0,
            assetIndex: revenueTokenId,
            suggestedParams: { ...params }
        });
        txns.push(optInTxn);
    }

    // 2. Add Claim App Call
    const boxName = new Uint8Array(Buffer.concat([Buffer.from("p_"), Buffer.from(ipId)]));
    const claimTxn = algosdk.makeApplicationNoOpTxnFromObject({
      sender: userAddress,
      appIndex: revenuePoolAppId,
      appArgs: [
          new Uint8Array(Buffer.from('claim_rev_tokens')),
          new Uint8Array(Buffer.from(ipId)),
          encodeUint64(toTransfer)
      ],
      foreignAssets: [revenueTokenId],
      boxes: [{ appIndex: revenuePoolAppId, name: boxName }],
      // Higher fee to cover inner txn cost
      suggestedParams: { ...params, fee: 2000, flatFee: true } 
    });
    txns.push(claimTxn);

    // Group them
    algosdk.assignGroupID(txns);

    const txnsBase64 = txns.map(t => Buffer.from(algosdk.encodeUnsignedTransaction(t)).toString('base64'));

    return NextResponse.json(safeJson({
      success: true,
      transactions: txnsBase64, // Array of transactions
      claimInfo: { tokensToTransfer: toTransfer }
    }));

  } catch (error) {
    console.error("Claim Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { signedTxns, signedTxn } = await request.json(); // Accept array or single
    const client = getLocalClient();

    // Handle both single string (legacy) and array (group)
    let rawTxns;
    if (signedTxns && Array.isArray(signedTxns)) {
        rawTxns = signedTxns.map(t => new Uint8Array(Buffer.from(t, 'base64')));
    } else if (signedTxn) {
        rawTxns = [new Uint8Array(Buffer.from(signedTxn, 'base64'))];
    } else {
        throw new Error("No signed transactions provided");
    }

    const { txId } = await client.sendRawTransaction(rawTxns).do();
    const info = await algosdk.waitForConfirmation(client, txId, 10); // 10 rounds wait

    return NextResponse.json({ success: true, txId, confirmedRound: info['confirmed-round'] });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}