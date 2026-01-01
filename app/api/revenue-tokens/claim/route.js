import { NextResponse } from "next/server";
import algosdk from "algosdk";
import { getAlgodClient, getTransactionParams, waitForConfirmation } from "@/lib/algorand";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST(request) {
  try {
    const { userAddress, ipAssetId } = await request.json();
    if (!userAddress || !ipAssetId) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    const algodClient = getAlgodClient();
    const { db } = await connectToDatabase();

    // 1. GET ASSET DETAILS
    const ipAsset = await db.collection("ip_assets").findOne({ id: ipAssetId });
    if (!ipAsset || !ipAsset.revenuePoolAppId) {
        return NextResponse.json({ error: "Pool not found" }, { status: 404 });
    }

    const appId = ipAsset.revenuePoolAppId;
    const tokenID = ipAsset.revenueTokenAssetId;

    // 2. CHECK USER STATUS
    // A. Check if user is opted-in to Revenue Token
    let isOptedIn = false;
    try {
        const accountInfo = await algodClient.accountInformation(userAddress).do();
        isOptedIn = accountInfo.assets.some(a => a['asset-id'] === tokenID);
    } catch (e) {
        // User might be new/empty, assume not opted in
        isOptedIn = false;
    }

    // B. Check if user is opted-in to USDC (Required for getting paid)
    const USDC_ID = parseInt(process.env.NEXT_PUBLIC_USDC_ASSET_ID || '10458941');
    let isUsdcOptedIn = false;
    try {
        const accountInfo = await algodClient.accountInformation(userAddress).do();
        isUsdcOptedIn = accountInfo.assets.some(a => a['asset-id'] === USDC_ID);
    } catch (e) {
        isUsdcOptedIn = false;
    }

    // 3. CONSTRUCT TRANSACTION GROUP
    const params = await getTransactionParams();
    const txns = [];

    // STEP 1: OPT-INs (If needed)
    // If they don't have the Revenue Token, we assume they are claiming it now.
    if (!isOptedIn) {
        const optInTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
            sender: userAddress,
            receiver: userAddress,
            assetIndex: tokenID,
            amount: 0, // 0 amount = Opt-In
            suggestedParams: params
        });
        txns.push(optInTxn);
    }

    // If they don't have USDC, they need it to receive the payout.
    if (!isUsdcOptedIn) {
        const usdcOptIn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
            sender: userAddress,
            receiver: userAddress,
            assetIndex: USDC_ID,
            amount: 0,
            suggestedParams: params
        });
        txns.push(usdcOptIn);
    }

    // STEP 2: THE CLAIM CALL
    // We send the "claim" command. The contract decides whether to send Tokens or USDC.
    const boxName = new Uint8Array(Buffer.concat([Buffer.from("p_"), Buffer.from(ipAssetId)]));

    const claimTxn = algosdk.makeApplicationNoOpTxnFromObject({
        sender: userAddress,
        appIndex: appId,
        appArgs: [
            new Uint8Array(Buffer.from("claim")),
            new Uint8Array(Buffer.from(ipAssetId))
        ],
        boxes: [{ appIndex: appId, name: boxName }],
        foreignAssets: [USDC_ID, tokenID], // Allow contract to send both
        // Fee must cover the inner transactions (payouts)
        // 2000 = 1000 (Call) + 1000 (Inner Transfer)
        suggestedParams: { ...params, fee: 2000, flatFee: true }
    });
    txns.push(claimTxn);

    // 4. GROUP & ENCODE
    if (txns.length > 1) {
        algosdk.assignGroupID(txns);
    }

    const encodedTxns = txns.map(t => Buffer.from(algosdk.encodeUnsignedTransaction(t)).toString("base64"));

    return NextResponse.json({ 
        success: true, 
        transactions: encodedTxns,
        message: !isOptedIn ? "Opt-In & Claim" : "Claiming Payout"
    });

  } catch (error) {
    console.error("Claim Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}