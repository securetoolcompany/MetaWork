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

async function waitForConfirmationLocal(txId) {
  const client = getLocalClient();
  const status = await client.status().do();
  let lastRound = status['last-round'];
  while (true) {
    const pendingInfo = await client.pendingTransactionInformation(txId).do();
    if (pendingInfo['confirmed-round'] !== null && pendingInfo['confirmed-round'] > 0) return pendingInfo;
    if (pendingInfo['pool-error']) throw new Error(`Rejected: ${pendingInfo['pool-error']}`);
    await client.statusAfterBlock(lastRound).do();
    lastRound++;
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

    if (!userAsset) return NextResponse.json({ error: 'Opt-in required', needsOptIn: true }, { status: 400 });

    // Use Basis Points logic for amount
    // Total Supply (V2) is 100,000,000
    const totalTokens = 100000000;
    const percentage = Number(stakeholder.percentage);
    const allocated = Math.floor((percentage / 100) * totalTokens);
    const balance = Number(userAsset.amount);

    // Safety check: Don't claim if balance is close to allocation
    const toTransfer = allocated - balance;
    if (toTransfer <= 0) return NextResponse.json({ error: 'Nothing to claim' }, { status: 400 });

    const params = await algodClient.getTransactionParams().do();

    const boxName = new Uint8Array(Buffer.concat([Buffer.from('stk_'), algosdk.decodeAddress(userAddress).publicKey]));

    // --- CRITICAL FEE FIX ---
    // Fee: 3000 covers (Call + Inner Asset Transfer + Opcode Budget)
    const txn = algosdk.makeApplicationNoOpTxnFromObject({
      sender: userAddress,
      appIndex: revenuePoolAppId,
      appArgs: [new Uint8Array(Buffer.from('claim_tokens'))],
      foreignAssets: [revenueTokenId],
      boxes: [{ appIndex: revenuePoolAppId, name: boxName }],
      suggestedParams: { ...params, fee: 3000, flatFee: true } 
    });

    const txnBase64 = Buffer.from(algosdk.encodeUnsignedTransaction(txn)).toString('base64');

    return NextResponse.json(safeJson({
      success: true,
      transaction: txnBase64,
      claimInfo: { tokensToTransfer: toTransfer }
    }));

  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { signedTxn } = await request.json();
    const client = getLocalClient();
    const { txid } = await client.sendRawTransaction(new Uint8Array(Buffer.from(signedTxn, 'base64'))).do();
    await waitForConfirmationLocal(txid);
    return NextResponse.json({ success: true, txId: txid });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}