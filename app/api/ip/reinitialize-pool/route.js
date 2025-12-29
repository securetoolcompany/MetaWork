import { NextResponse } from "next/server";
import algosdk from "algosdk";
import { getAlgodClient, getTransactionParams } from "@/lib/algorand";
import { connectToDatabase } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { safeJson } from "@/lib/utils";

const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || "10458941");

/**
 * POST /api/ip/reinitialize-pool
 * Reinitialize a pool that was deployed but not properly set up
 * This creates transactions for init, create_tokens, and set_stakeholder
 */
export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization");
    const cookieToken = request.cookies.get("auth_token")?.value;
    const token = authHeader?.substring(7) || cookieToken;

    if (!token) {
      return NextResponse.json(
        { error: "Authorization required" },
        { status: 401 },
      );
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const body = await request.json();
    const { ipAssetId } = body;

    if (!ipAssetId) {
      return NextResponse.json(
        { error: "ipAssetId is required" },
        { status: 400 },
      );
    }

    const { db } = await connectToDatabase();
    const algodClient = getAlgodClient();

    // Find the IP asset
    const ipAsset = await db.collection("ip_assets").findOne({
      id: ipAssetId,
      ownerId: decoded.userId,
    });

    if (!ipAsset) {
      return NextResponse.json(
        { error: "IP asset not found" },
        { status: 404 },
      );
    }

    if (!ipAsset.revenuePoolAppId) {
      return NextResponse.json(
        { error: "No pool deployed for this IP" },
        { status: 400 },
      );
    }

    const poolAppId = Number(ipAsset.revenuePoolAppId);
    const poolAddress = algosdk.getApplicationAddress(poolAppId);
    const creatorAddress = ipAsset.ownerWallet;

    console.log(`[reinitialize] Pool ${poolAppId} for IP "${ipAsset.name}"`);
    console.log(`[reinitialize] Pool address: ${poolAddress}`);

    // ============================================================
    // INSERTED CHECK: REPAIR / SYNC LOGIC
    // ============================================================
    // Add this check at the very beginning of your reinitialize-pool logic
    const appInfo = await algodClient
      .getApplicationByID(Number(poolAppId))
      .do();
    const globalState = appInfo.params["global-state"] || [];

    // Look for the revenue token key
    const tokenIdItem = globalState.find(
      (item) => Buffer.from(item.key, "base64").toString() === "rev_token_id",
    );

    if (tokenIdItem && tokenIdItem.value.uint > 0) {
      const revTokenId = Number(tokenIdItem.value.uint);

      // FORCE REPAIR: If the token exists on-chain, just update the DB and stop.
      await db.collection("ip_assets").updateOne(
        { revenuePoolAppId: Number(poolAppId) },
        {
          $set: {
            status: "minted",
            revenueTokenAssetId: revTokenId,
            revenueTokenId: revTokenId,
          },
        },
      );

      return NextResponse.json({
        success: true,
        message: "Repair successful: Database synced with blockchain.",
        synced: true,
        revenueTokenId: revTokenId,
      });
    }
    // ============================================================

    console.log(
      `[reinitialize] Current global state keys: ${globalState.length}`,
    );

    let tokensCreated = false;
    let existingTokenId = null;

    for (const item of globalState) {
      const key = Buffer.from(item.key, "base64").toString();
      console.log(`[reinitialize] State key: ${key} = ${item.value.uint}`);

      if (key === "tokens_created" && item.value.uint === 1) {
        tokensCreated = true;
      }
      if (key === "rev_token_id" && item.value.uint > 0) {
        existingTokenId = Number(item.value.uint);
      }
    }

    if (tokensCreated && existingTokenId) {
      // Pool is already initialized, just update DB
      await db.collection("ip_assets").updateOne(
        { id: ipAssetId },
        {
          $set: {
            revenueTokenAssetId: existingTokenId,
            revenueTokenId: existingTokenId,
            status: "minted",
          },
        },
      );

      return NextResponse.json(
        safeJson({
          success: true,
          alreadyInitialized: true,
          revenueTokenId: existingTokenId,
          message: "Pool was already initialized. Database updated.",
        }),
      );
    }

    // Check pool balance
    const poolAccount = await algodClient.accountInformation(poolAddress).do();
    const poolBalance = Number(poolAccount.amount);
    console.log(`[reinitialize] Pool balance: ${poolBalance / 1000000} ALGO`);

    // Create transactions for reinitialization
    const suggestedParams = await getTransactionParams();
    const stakeholders = ipAsset.stakeholders || [];
    const tokenName = `${ipAsset.name} Revenue`.substring(0, 32);
    const unitName = `REV${(ipAssetId || "IP").substring(0, 4).toUpperCase()}`;

    const transactions = [];

    // Fund the pool if needed (min 0.5 ALGO for token creation)
    if (poolBalance < 500000) {
      const fundAmount = 500000 - poolBalance;
      console.log(`[reinitialize] Adding ${fundAmount / 1000000} ALGO to pool`);
      transactions.push(
        algosdk.makePaymentTxnWithSuggestedParamsFromObject({
          sender: creatorAddress,
          receiver: poolAddress,
          amount: fundAmount,
          suggestedParams,
        }),
      );
    }

    // Initialize pool if not done
    if (globalState.length === 0) {
      console.log(`[reinitialize] Adding init transaction`);
      transactions.push(
        algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams,
          appIndex: Number(poolAppId),
          appArgs: [
            new Uint8Array(Buffer.from("init")),
            new Uint8Array(Buffer.from(ipAssetId)),
          ],
        }),
      );
    }

    // Create tokens if not done
    if (!tokensCreated) {
      console.log(`[reinitialize] Adding create_tokens transaction`);
      transactions.push(
        algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams: { ...suggestedParams, fee: 2000 },
          appIndex: Number(poolAppId),
          appArgs: [
            new Uint8Array(Buffer.from("create_tokens")),
            new Uint8Array(Buffer.from(tokenName)),
            new Uint8Array(Buffer.from(unitName)),
          ],
        }),
      );
    }

    // Opt-in to USDC
    const poolAssets = poolAccount.assets || [];
    const hasUSDC = poolAssets.some(
      (a) => Number(a["asset-id"]) === USDC_ASSET_ID,
    );
    if (!hasUSDC) {
      console.log(`[reinitialize] Adding USDC opt-in transaction`);
      transactions.push(
        algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams,
          appIndex: Number(poolAppId),
          appArgs: [new Uint8Array(Buffer.from("opt_in_usdc"))],
          foreignAssets: [USDC_ASSET_ID],
        }),
      );
    }

    // Set stakeholder allocations
    for (const stakeholder of stakeholders) {
      // Ensure a clean primitive number by converting to string then back to int
      const cleanPercentage = parseInt(stakeholder.percentage.toString(), 10);

      transactions.push(
        algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams: { ...suggestedParams, fee: 2000 },
          appIndex: Number(poolAppId),
          appArgs: [
            new Uint8Array(Buffer.from("set_stakeholder")),
            algosdk.decodeAddress(stakeholder.address).publicKey,
            algosdk.encodeUint64(cleanPercentage),
          ],
          boxes: [
            {
              appIndex: Number(poolAppId),
              name: Buffer.concat([
                Buffer.from("stk_"),
                algosdk.decodeAddress(stakeholder.address).publicKey,
              ]),
            },
          ],
        }),
      );
    }

    if (transactions.length === 0) {
      return NextResponse.json(
        { error: "No transactions needed" },
        { status: 400 },
      );
    }

    algosdk.assignGroupID(transactions);

    const txnsBase64 = transactions.map((txn) =>
      Buffer.from(algosdk.encodeUnsignedTransaction(txn)).toString("base64"),
    );

    // Update status
    await db
      .collection("ip_assets")
      .updateOne({ id: ipAssetId }, { $set: { status: "pending_reinit" } });

    return NextResponse.json(
      safeJson({
        success: true,
        step: "reinit_pool",
        ipAssetId,
        poolAppId,
        poolAddress,
        transactions: txnsBase64,
        transactionCount: transactions.length,
        message: `Sign ${transactions.length} transactions to reinitialize pool`,
      }),
    );
  } catch (error) {
    console.error("[reinitialize] Error:", error);
    return NextResponse.json(
      {
        error: error.message || "Failed to create reinit transactions",
      },
      { status: 500 },
    );
  }
}

/**
 * PUT /api/ip/reinitialize-pool
 * Confirm the reinitialize transactions were signed and sent
 */
export async function PUT(request) {
  try {
    const authHeader = request.headers.get("authorization");
    const cookieToken = request.cookies.get("auth_token")?.value;
    const token = authHeader?.substring(7) || cookieToken;

    if (!token) {
      return NextResponse.json(
        { error: "Authorization required" },
        { status: 401 },
      );
    }

    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const body = await request.json();
    const { ipAssetId, signedTxns } = body;

    if (!ipAssetId || !signedTxns) {
      return NextResponse.json(
        { error: "ipAssetId and signedTxns are required" },
        { status: 400 },
      );
    }

    const { db } = await connectToDatabase();
    const algodClient = getAlgodClient();

    const ipAsset = await db.collection("ip_assets").findOne({
      id: ipAssetId,
      ownerId: decoded.userId,
    });

    if (!ipAsset) {
      return NextResponse.json(
        { error: "IP asset not found" },
        { status: 404 },
      );
    }

    // Submit all signed transactions
    const signedTxnBytes = signedTxns.map(
      (txn) => new Uint8Array(Buffer.from(txn, "base64")),
    );

    console.log(
      `[reinitialize] Submitting ${signedTxnBytes.length} transactions`,
    );

    const { txid } = await algodClient.sendRawTransaction(signedTxnBytes).do();
    console.log(`[reinitialize] Submitted: ${txid}`);

    // Wait for confirmation
    let confirmedTxn;
    for (let i = 0; i < 15; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      try {
        confirmedTxn = await algodClient
          .pendingTransactionInformation(txid)
          .do();
        if (confirmedTxn["confirmed-round"]) {
          console.log(
            `[reinitialize] Confirmed at round ${confirmedTxn["confirmed-round"]}`,
          );
          break;
        }
      } catch (e) {
        // Transaction not yet confirmed
      }
    }

    if (!confirmedTxn?.["confirmed-round"]) {
      throw new Error("Transaction confirmation timeout");
    }

    // Get the token ID from pool state
    const poolAppId = Number(ipAsset.revenuePoolAppId);
    console.log(`[reinitialize] Fetching app info for pool: ${poolAppId}`);

    // Wait a bit for state to update
    await new Promise((r) => setTimeout(r, 2000));

    const appInfo = await algodClient.getApplicationByID(poolAppId).do();
    const globalState = appInfo.params?.["global-state"] || [];

    console.log(
      `[reinitialize] Pool global state (${globalState.length} keys):`,
    );

    let revenueTokenId = null;
    for (const item of globalState) {
      const key = Buffer.from(item.key, "base64").toString();
      console.log(`[reinitialize] State: ${key} = ${item.value.uint}`);

      if (key === "rev_token_id") {
        revenueTokenId = Number(item.value.uint);
      }
    }

    if (!revenueTokenId || revenueTokenId === 0) {
      // Try to get from created assets on pool address
      const poolAddress = algosdk.getApplicationAddress(poolAppId);
      const poolAccount = await algodClient
        .accountInformation(poolAddress)
        .do();
      const createdAssets = poolAccount["created-assets"] || [];

      console.log(
        `[reinitialize] Pool created assets: ${createdAssets.length}`,
      );

      if (createdAssets.length > 0) {
        revenueTokenId = Number(createdAssets[0].index);
        console.log(
          `[reinitialize] Got token ID from created assets: ${revenueTokenId}`,
        );
      }
    }

    if (!revenueTokenId || revenueTokenId === 0) {
      console.warn("[reinitialize] WARNING: Could not find token ID");
      return NextResponse.json(
        {
          success: false,
          error:
            "Token creation may have failed. Please check the pool on explorer.",
        },
        { status: 500 },
      );
    }

    // Update database
    await db.collection("ip_assets").updateOne(
      { id: ipAssetId },
      {
        $set: {
          revenueTokenAssetId: revenueTokenId,
          revenueTokenId: revenueTokenId,
          status: "minted",
        },
      },
    );

    console.log(`[reinitialize] Success! Token ID: ${revenueTokenId}`);

    return NextResponse.json(
      safeJson({
        success: true,
        revenueTokenId,
        poolAppId,
        message: `Pool reinitialized! Revenue token: ${revenueTokenId}`,
      }),
    );
  } catch (error) {
    console.error("[reinitialize] Confirm error:", error);
    return NextResponse.json(
      {
        error: error.message || "Failed to confirm reinit",
      },
      { status: 500 },
    );
  }
}
