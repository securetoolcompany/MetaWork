import { NextResponse } from "next/server";
import algosdk from "algosdk";
import {
  getAlgodClient,
  getTransactionParams,
  waitForConfirmation,
} from "@/lib/algorand";
import { connectToDatabase } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import {
  uploadFileToPinata,
  uploadJsonToPinata,
  createARC3Metadata,
} from "@/lib/pinata";
import { safeJson } from "@/lib/utils";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || "10458941");

// Get compiled V2 pool programs
function getPoolPrograms() {
  const contractsDir = path.join(process.cwd(), "contracts");
  const approvalTeal = fs.readFileSync(
    path.join(contractsDir, "revenue_pool_v2_approval.teal"),
    "utf8",
  );
  const clearTeal = fs.readFileSync(
    path.join(contractsDir, "revenue_pool_v2_clear.teal"),
    "utf8",
  );
  return { approvalTeal, clearTeal };
}

async function compileTeal(tealSource) {
  const algodClient = getAlgodClient();
  const compiled = await algodClient.compile(tealSource).do();
  return new Uint8Array(Buffer.from(compiled.result, "base64"));
}

/**
 * POST /api/ip/mint-v2
 * Step 1: Upload to IPFS, deploy pool, init pool, create tokens, set stakeholders
 */
export async function POST(request) {
  try {
    // Auth check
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

    const { db } = await connectToDatabase();
    const user = await db.collection("users").findOne({ id: decoded.userId });

    if (!user?.walletAddress) {
      return NextResponse.json(
        { error: "Please connect your wallet first" },
        { status: 400 },
      );
    }

    const formData = await request.formData();
    const name = formData.get("name");
    const description = formData.get("description");
    const category = formData.get("category");
    const tags = formData.get("tags");
    const licensable = formData.get("licensable") !== "false";
    const licenseFeeUsd = parseFloat(formData.get("licenseFeeUsd") || "2.50");
    const isPublic = formData.get("isPublic") !== "false";
    const imageFile = formData.get("image");
    const stakeholdersJson = formData.get("stakeholders");

    if (!name || !description || !imageFile) {
      return NextResponse.json(
        { error: "Name, description, and image are required" },
        { status: 400 },
      );
    }

    // Parse stakeholders
    let stakeholders = [];
    try {
      const rawStakeholders = stakeholdersJson ? JSON.parse(stakeholdersJson) : [];
      stakeholders = rawStakeholders.map(s => ({
        ...s,
        // Force integer conversion immediately
        percentage: Math.max(0, parseInt(s.percentage, 10) || 0)
      }));
    } catch (e) {
      console.log("No stakeholders provided, using defaults");
    }

    // Ensure platform always gets their allocation
    const platformWallet =
      process.env.METAWORK_PLATFORM_WALLET ||
      "WNXGR6DCD4FWCK62JHWNI6OE37XMJGZFHO42FYFEGW5P3G4MYO4AJYJGTI";

    // Default stakeholders if none provided
    if (stakeholders.length === 0) {
      stakeholders = [
        { address: user.walletAddress, percentage: 80, name: "Creator" },
        { address: platformWallet, percentage: 20, name: "Platform" },
      ];
    } else {
      // Ensure platform is included (if not already)
      const platformExists = stakeholders.some(
        (s) => s.address === platformWallet,
      );
      if (!platformExists) {
        // Calculate remaining for platform (at least 20%)
        const totalAllocated = stakeholders.reduce(
          (sum, s) => sum + s.percentage,
          0,
        );
        const platformPercentage = Math.max(20, 100 - totalAllocated);

        if (platformPercentage > 0) {
          // Reduce other allocations proportionally if needed
          if (totalAllocated + platformPercentage > 100) {
            const scale = (100 - platformPercentage) / totalAllocated;
            stakeholders = stakeholders.map((s) => ({
              ...s,
              percentage: Math.floor(s.percentage * scale),
            }));
          }
          stakeholders.push({
            address: platformWallet,
            percentage: platformPercentage,
            name: "Platform",
          });
        }
      }
    }

    // Ensure total is 100%
    const totalPercentage = stakeholders.reduce(
      (sum, s) => sum + s.percentage,
      0,
    );
    if (totalPercentage !== 100 && stakeholders.length > 0) {
      // Adjust first stakeholder to make total 100%
      stakeholders[0].percentage += 100 - totalPercentage;
    }

    console.log("=== Mint V2 Flow ===");
    console.log("Creator:", user.walletAddress);
    console.log("Stakeholders:", stakeholders);

    // ========================================
    // STEP 1: Upload to IPFS
    // ========================================
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    const imageResult = await uploadFileToPinata(
      imageBuffer,
      `${name.replace(/\s+/g, "_")}_image.png`,
      { name: `${name} Image` },
    );
    console.log("Image uploaded to IPFS:", imageResult.ipfsUrl);

    const metadata = createARC3Metadata({
      name,
      description,
      imageUrl: imageResult.ipfsUrl,
      category,
      tags: tags ? tags.split(",").map((t) => t.trim()) : [],
      creator: user.walletAddress,
      licensable,
      licenseFeeUsd,
    });

    const metadataResult = await uploadJsonToPinata(
      metadata,
      `${name.replace(/\s+/g, "_")}_metadata.json`,
    );
    console.log("Metadata uploaded to IPFS:", metadataResult.ipfsUrl);

    const metadataHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(metadata))
      .digest("base64");

    // Generate IP asset ID
    const ipAssetId = `ip_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const unitName =
      name
        .substring(0, 8)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "") || "IPNFT";

    // ========================================
    // STEP 2: Create transactions for pool deployment
    // ========================================
    const { approvalTeal, clearTeal } = getPoolPrograms();
    const [approvalProgram, clearProgram] = await Promise.all([
      compileTeal(approvalTeal),
      compileTeal(clearTeal),
    ]);

    const suggestedParams = await getTransactionParams();
    const creatorAddress = user.walletAddress;

    console.log("Creating deploy transaction for creator:", creatorAddress);

    // FIX: Force flatFee for deploy txn
    const deployTxn = algosdk.makeApplicationCreateTxnFromObject({
      sender: creatorAddress,
      suggestedParams: { ...suggestedParams, fee: 2000, flatFee: true },
      onComplete: algosdk.OnApplicationComplete.NoOpOC,
      approvalProgram,
      clearProgram,
      numGlobalByteSlices: 2,
      numGlobalInts: 5,
      numLocalByteSlices: 0,
      numLocalInts: 1,
      extraPages: 1,
    });

    const deployTxnBase64 = Buffer.from(
      algosdk.encodeUnsignedTransaction(deployTxn),
    ).toString("base64");

    // Save initial IP asset record
    const ipAsset = {
      id: ipAssetId,
      name,
      description,
      category,
      tags: tags ? tags.split(",").map((t) => t.trim()) : [],
      imageUrl: imageResult.ipfsUrl,
      imageIpfsHash: imageResult.ipfsHash,
      metadataUrl: metadataResult.ipfsUrl,
      metadataIpfsHash: metadataResult.ipfsHash,
      metadataHash,
      licensable,
      licenseFeeUsd,
      isPublic,
      ownerId: decoded.userId,
      ownerWallet: user.walletAddress,
      stakeholders,
      nftAssetId: null,
      revenueTokenAssetId: null,
      revenuePoolAppId: null,
      revenuePoolAddress: null,
      status: "pending_pool_deploy",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection("ip_assets").insertOne(ipAsset);

    return NextResponse.json(safeJson({
      success: true,
      step: "deploy_pool",
      ipAssetId,
      ipAsset,
      transaction: deployTxnBase64,
      txnId: deployTxn.txID(),
      stakeholders,
      metadataUrl: metadataResult.ipfsUrl,
      metadataHash,
      unitName,
      message: "Step 1/3: Sign to deploy your Revenue Pool contract",
    }));
  } catch (error) {
    console.error("Mint V2 error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to start minting" },
      { status: 500 },
    );
  }
}

/**
 * PUT /api/ip/mint-v2
 * Handle subsequent steps after initial deploy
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
    const { step, ipAssetId, signedTxn, signedTxns } = body;

    const { db } = await connectToDatabase();
    const algodClient = getAlgodClient();
    const suggestedParams = await getTransactionParams();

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

    const creatorAddress = ipAsset.ownerWallet;

    // ========================================
    // STEP: SYNC / REPAIR (Optional)
    // ========================================
    if (step === "sync") {
      console.log("=== sync step ===");
      if (!ipAsset.revenuePoolAppId) {
        return NextResponse.json({
          success: true,
          step: "needs_deploy",
          message: "Not deployed",
        });
      }

      const poolAppId = Number(ipAsset.revenuePoolAppId);
      const appInfo = await algodClient.getApplicationByID(poolAppId).do();
      const globalState = appInfo.params?.["global-state"] || [];

      let revTokenId = null;
      for (const item of globalState) {
        const key = Buffer.from(item.key, "base64").toString();
        if (key === "rev_token_id") revTokenId = Number(item.value.uint);
      }

      if (revTokenId) {
        await db.collection("ip_assets").updateOne(
          { id: ipAssetId },
          {
            $set: {
              revenueTokenAssetId: revTokenId,
              status: "pending_nft_mint",
            },
          },
        );
        return NextResponse.json(
          safeJson({
            success: true,
            step: "sync_complete",
            revenueTokenId: revTokenId,
            synced: true
          }),
        );
      }
    }

    // ========================================
    // STEP: CONFIRM POOL DEPLOY & GENERATE INIT
    // ========================================
    if (step === "confirm_deploy") {
      const signedTxnBytes = new Uint8Array(Buffer.from(signedTxn, "base64"));
      const { txid } = await algodClient
        .sendRawTransaction(signedTxnBytes)
        .do();
      const confirmedTxn = await waitForConfirmation(txid, 15);

      // Check for on-chain errors
      if (confirmedTxn["pool-error"]) {
        throw new Error(`Transaction failed on-chain: ${confirmedTxn["pool-error"]}`);
      }

      // Robust App ID extraction
      const rawAppId = confirmedTxn["application-index"] || 
                       confirmedTxn["applicationIndex"] || 
                       confirmedTxn["created-application-index"] ||
                       confirmedTxn["createdApplicationIndex"];

      const poolAppId = Number(rawAppId);

      if (!poolAppId || isNaN(poolAppId)) {
         throw new Error("Failed to retrieve valid Application ID from transaction response");
      }

      const poolAddress = algosdk.getApplicationAddress(poolAppId);

      await db.collection("ip_assets").updateOne(
        { id: ipAssetId },
        {
          $set: {
            revenuePoolAppId: poolAppId,
            revenuePoolAddress: poolAddress,
            status: "pending_pool_init",
          },
        },
      );

      // --- GENERATE INITIALIZATION TRANSACTIONS ---
      const stakeholders = ipAsset.stakeholders || [];
      const tokenName = `${ipAsset.name} Revenue`.substring(0, 32);
      const revUnitName = `REV${ipAssetId.substring(0, 4).toUpperCase()}`;

      const transactions = [];

      // FIX: Use flatFee: true for ALL transactions to prevent group ID mismatch
      const params = { ...suggestedParams, flatFee: true };

      // 1. Fund Pool (MBR)
      transactions.push(
        algosdk.makePaymentTxnWithSuggestedParamsFromObject({
          sender: creatorAddress,
          receiver: poolAddress,
          amount: 500000,
          suggestedParams: { ...params, fee: 1000 },
        }),
      );

      // 2. Initialize
      transactions.push(
        algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams: { ...params, fee: 1000 },
          appIndex: poolAppId,
          appArgs: [
            new Uint8Array(Buffer.from("init")),
            new Uint8Array(Buffer.from(ipAssetId)),
          ],
        }),
      );

      // 3. Create Tokens
      transactions.push(
        algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams: { ...params, fee: 2000 },
          appIndex: poolAppId,
          appArgs: [
            new Uint8Array(Buffer.from("create_tokens")),
            new Uint8Array(Buffer.from(tokenName)),
            new Uint8Array(Buffer.from(revUnitName)),
          ],
        }),
      );

      // 4. Set Stakeholders
      for (const stakeholder of stakeholders) {
        let cleanPercentage = parseInt(stakeholder.percentage, 10);
        if (isNaN(cleanPercentage) || cleanPercentage < 0) cleanPercentage = 0;
        if (cleanPercentage > 100) cleanPercentage = 100;

        transactions.push(
          algosdk.makeApplicationNoOpTxnFromObject({
            sender: creatorAddress,
            suggestedParams: { ...params, fee: 2000 },
            appIndex: poolAppId,
            appArgs: [
              new Uint8Array(Buffer.from("set_stakeholder")),
              algosdk.decodeAddress(stakeholder.address).publicKey,
              algosdk.encodeUint64(cleanPercentage),
            ],
            boxes: [
              {
                appIndex: poolAppId,
                name: Buffer.concat([
                  Buffer.from("stk_"),
                  algosdk.decodeAddress(stakeholder.address).publicKey,
                ]),
              },
            ],
          }),
        );
      }

      algosdk.assignGroupID(transactions);

      const txnsBase64 = transactions.map((txn) =>
        Buffer.from(algosdk.encodeUnsignedTransaction(txn)).toString("base64"),
      );

      return NextResponse.json(
        safeJson({
          success: true,
          step: "init_pool",
          transactions: txnsBase64,
          transactionCount: transactions.length,
          message:
            "Pool deployed! Step 2/3: Sign to initialize and set stakeholders.",
        }),
      );
    }

    // ========================================
    // STEP: CONFIRM POOL INIT
    // ========================================
    if (step === "confirm_init") {
      const signedTxnBytes = signedTxns.map(
        (txn) => new Uint8Array(Buffer.from(txn, "base64")),
      );

      try {
        const { txid } = await algodClient.sendRawTransaction(signedTxnBytes).do();
        await waitForConfirmation(txid, 15);
      } catch (e) {
        throw new Error(`Init transactions failed: ${e.message}`);
      }

      const poolAppId = Number(ipAsset.revenuePoolAppId);

      // Retry loop to get token ID
      let revenueTokenId = null;
      let retries = 0;

      while (!revenueTokenId && retries < 10) {
        try {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          const appInfo = await algodClient.getApplicationByID(poolAppId).do();
          const globalState = appInfo.params?.["global-state"] || [];
          for (const item of globalState) {
            const key = Buffer.from(item.key, "base64").toString();
            if (key === "rev_token_id") revenueTokenId = Number(item.value.uint);
          }
          if (revenueTokenId) break;
        } catch (e) {
          console.log(`Retry ${retries} failed:`, e.message);
        }
        retries++;
      }

      // Fallback: Check pool account created assets
      if (!revenueTokenId) {
        try {
          const poolAddr = algosdk.getApplicationAddress(poolAppId);
          const acct = await algodClient.accountInformation(poolAddr).do();
          if (acct['created-assets']?.length > 0) {
            revenueTokenId = Number(acct['created-assets'][0].index);
          }
        } catch (e) { console.warn("Fallback failed", e.message); }
      }

      if (revenueTokenId) {
        await db.collection("ip_assets").updateOne(
          { id: ipAssetId },
          {
            $set: {
              revenueTokenAssetId: revenueTokenId,
              status: "pending_nft_mint",
            },
          },
        );
      }

      // FIX: Ensure flatFee on NFT mint too
      const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
        sender: creatorAddress,
        total: 1,
        decimals: 0,
        defaultFrozen: false,
        unitName: "IPNFT",
        assetName: ipAsset.name.substring(0, 32),
        assetURL: ipAsset.metadataUrl,
        suggestedParams: { ...suggestedParams, flatFee: true, fee: 1000 },
      });

      return NextResponse.json(
        safeJson({
          success: true,
          step: "mint_nft",
          transaction: Buffer.from(
            algosdk.encodeUnsignedTransaction(nftTxn),
          ).toString("base64"),
          message: "Pool initialized! Step 3/3: Sign to mint your IP NFT",
        }),
      );
    }

    // ========================================
    // STEP: CONFIRM NFT MINT
    // ========================================
    if (step === "confirm_nft") {
      const signedTxnBytes = new Uint8Array(Buffer.from(signedTxn, "base64"));
      const { txid } = await algodClient
        .sendRawTransaction(signedTxnBytes)
        .do();
      const confirmedTxn = await waitForConfirmation(txid, 15);

      const rawAssetId = confirmedTxn["asset-index"] || 
                         confirmedTxn["assetIndex"] || 
                         confirmedTxn["created-asset-index"];
      const nftAssetId = Number(rawAssetId);

      // FINAL SAFETY CHECK: If revenue token ID was missed in init, find it now
      let revenueTokenId = ipAsset.revenueTokenAssetId;
      if (!revenueTokenId && ipAsset.revenuePoolAppId) {
        try {
          console.log("Backfilling missing revenue token ID...");
          const poolAppId = Number(ipAsset.revenuePoolAppId);
          const poolAddr = algosdk.getApplicationAddress(poolAppId);
          const acct = await algodClient.accountInformation(poolAddr).do();
          if (acct['created-assets']?.length > 0) {
            revenueTokenId = Number(acct['created-assets'][0].index);
          }
        } catch (e) {
          console.error("Backfill failed:", e.message);
        }
      }

      const updateData = { 
        nftAssetId, 
        status: "minted", 
        mintedAt: new Date() 
      };

      if (revenueTokenId) {
        updateData.revenueTokenAssetId = revenueTokenId;
        updateData.revenueTokenId = revenueTokenId;
      }

      await db
        .collection("ip_assets")
        .updateOne(
          { id: ipAssetId },
          { $set: updateData },
        );

      const updatedAsset = await db.collection("ip_assets").findOne({ id: ipAssetId });

      return NextResponse.json(
        safeJson({ 
          success: true, 
          step: "complete", 
          nftAssetId,
          ipAsset: updatedAsset,
          revenuePoolAppId: updatedAsset.revenuePoolAppId
        }),
      );
    }

    // If no step matched
    return NextResponse.json({ error: "Invalid step" }, { status: 400 });
  } catch (error) {
    console.error("Mint V2 PUT Error:", error);

    // Friendly error parsing
    let userMessage = error.message || "Internal Server Error";
    if (
      error.message?.includes("overspend") ||
      error.message?.includes("balance")
    ) {
      userMessage = "Insufficient ALGO balance.";
    }

    return NextResponse.json(
      { error: userMessage, originalError: error.message },
      { status: 500 },
    );
  }
}