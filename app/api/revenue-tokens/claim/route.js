import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { connectToDatabase } from '@/lib/mongodb';
import { safeJson } from '@/lib/utils';
import { GLOBAL_POOL_APP_ID, getProductBoxKey } from '@/lib/revenue-pool-utils';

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

    const revenueTokenId = Number(ip.revenueTokenAssetId);

    // Verify stakeholder status from DB (User friendly check, contract will also enforce)
    const stakeholder = ip.stakeholders?.find(s => s.address?.toLowerCase() === userAddress.toLowerCase());
    if (!stakeholder) return NextResponse.json({ error: 'Not a stakeholder' }, { status: 403 });

    const algodClient = getLocalClient();
    const accountInfo = await algodClient.accountInformation(userAddress).do();
    const userAsset = accountInfo.assets?.find(a => Number(a['asset-id']) === revenueTokenId);

    if (!userAsset) return NextResponse.json({ error: 'Opt-in required', needsOptIn: true }, { status: 400 });

    const params = await algodClient.getTransactionParams().do();

    // Call 'claim_rev_tokens' on Global App
    // Needs Box Ref: Product Box
    const txn = algosdk.makeApplicationNoOpTxnFromObject({
      sender: userAddress,
      appIndex: GLOBAL_POOL_APP_ID,
      appArgs: [
        new Uint8Array(Buffer.from('claim_rev_tokens')),
        new Uint8Array(Buffer.from(ipId))
      ],
      foreignAssets: [revenueTokenId],
      boxes: [{ appIndex: GLOBAL_POOL_APP_ID, name: getProductBoxKey(ipId) }],
      suggestedParams: { ...params, fee: 3000, flatFee: true } // Fee covers inner transfer
    });

    const txnBase64 = Buffer.from(algosdk.encodeUnsignedTransaction(txn)).toString('base64');

    return NextResponse.json(safeJson({
      success: true,
      transaction: txnBase64,
      claimInfo: { 
          message: "Claiming allocated tokens"
      }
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