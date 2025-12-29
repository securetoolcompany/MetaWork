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
 *
 * New flow where Pool creates tokens (tokens never touch creator wallet):
 *
 * Step 1: Upload to IPFS, deploy pool, init pool, create tokens, set stakeholders
 * Step 2: Create IP NFT
 *
 * All in one API that returns transactions for signing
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
      stakeholders = stakeholdersJson ? JSON.parse(stakeholdersJson) : [];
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
    if (totalPercentage !== 100) {
      console.warn(
        `Stakeholder percentages sum to ${totalPercentage}, adjusting...`,
      );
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

    // Transaction 1: Deploy Revenue Pool contract
    const deployTxn = algosdk.makeApplicationCreateTxnFromObject({
      sender: creatorAddress,
      suggestedParams: { ...suggestedParams, fee: 2000 },
      onComplete: algosdk.OnApplicationComplete.NoOpOC,
      approvalProgram,
      clearProgram,
      numGlobalByteSlices: 2,
      numGlobalInts: 5,
      numLocalByteSlices: 0,
      numLocalInts: 1,
      extraPages: 1,
    });

    console.log("Deploy transaction created successfully");

    const deployTxnBase64 = Buffer.from(
      algosdk.encodeUnsignedTransaction(deployTxn),
    ).toString("base64");

    // ========================================
    // NEW: Define Stakeholder Logic for UI/Signing
    // ========================================
    // This part ensures that even before the appID is known, 
    // the system is prepared to create the necessary "stk_" boxes

    // Save initial IP asset record
    const ipAsset = {
      id: ipAssetId,
      name,
      description,
      // ... (rest of your existing ipAsset fields)
      status: "pending_pool_deploy",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection("ip_assets").insertOne(ipAsset);

    return NextResponse.json({
      success: true,
      step: "deploy_pool",
      ipAssetId,
      ipAsset,
      transaction: deployTxnBase64,
      txnId: deployTxn.txID(),
      stakeholders, // These will be used in the next step to create boxes
      metadataUrl: metadataResult.ipfsUrl,
      metadataHash,
      unitName,
      message: "Step 1/3: Sign to deploy your Revenue Pool contract",
    });

    // ========================================
    // NEW: CREATE INITIALIZATION GROUP
    // This creates the boxes that connect your wallet to the pool
    // ========================================
    const poolAddress = algosdk.getApplicationAddress(0); // Placeholder for group logic
    const tokenName = `${name} Revenue`.substring(0, 32);
    const revUnitName = `REV${ipAssetId.substring(0, 4).toUpperCase()}`;

    const transactions = [];

    // 1. Fund Pool (MBR)
    transactions.push(algosdk.makePaymentTxnWithSuggestedParamsFromObject({
      sender: creatorAddress,
      receiver: poolAddress,
      amount: 500000,
      suggestedParams
    }));

    // 2. Initialize
    transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
      sender: creatorAddress,
      suggestedParams,
      appIndex: 0, 
      appArgs: [new Uint8Array(Buffer.from("init")), new Uint8Array(Buffer.from(ipAssetId))]
    }));

    // 3. Set Stakeholders (THE CRITICAL BOX LOGIC)
    for (const stakeholder of stakeholders) {
      const cleanPercentage = parseInt(stakeholder.percentage.toString(), 10);
      transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
        sender: creatorAddress,
        suggestedParams: { ...suggestedParams, fee: 2000 },
        appIndex: 0,
        appArgs: [
          new Uint8Array(Buffer.from("set_stakeholder")),
          algosdk.decodeAddress(stakeholder.address).publicKey,
          algosdk.encodeUint64(cleanPercentage)
        ],
        boxes: [
          { 
            appIndex: Number(poolAppId), // Use the specific App ID, not 0
            name: Buffer.concat([
              Buffer.from("stk_"),
              algosdk.decodeAddress(stakeholder.address).publicKey,
            ])
          }
        ]
      }));
    }    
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
      // Will be set after minting
      nftAssetId: null,
      revenueTokenAssetId: null,
      revenuePoolAppId: null,
      revenuePoolAddress: null,
      status: "pending_pool_deploy",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await db.collection("ip_assets").insertOne(ipAsset);

    return NextResponse.json({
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
    });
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

    const suggestedParams = await getTransactionParams();
    const creatorAddress = ipAsset.ownerWallet;
    const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || "10458941");

    // ========================================
    // STEP: SYNC / REPAIR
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
        await db
          .collection("ip_assets")
          .updateOne(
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
          }),
        );
      }
    }

    // ========================================
    // STEP: CONFIRM POOL DEPLOY
    // ========================================
    if (step === "confirm_deploy") {
      const signedTxnBytes = new Uint8Array(Buffer.from(signedTxn, "base64"));
      const { txid } = await algodClient
        .sendRawTransaction(signedTxnBytes)
        .do();
      const confirmedTxn = await waitForConfirmation(txid, 15);

      const poolAppId = Number(
        confirmedTxn["application-index"] ||
          confirmedTxn["created-application-index"],
      );
      const poolAddress = algosdk.getApplicationAddress(poolAppId);

      await db
        .collection("ip_assets")
        .updateOne(
          { id: ipAssetId },
          {
            $set: {
              revenuePoolAppId: poolAppId,
              revenuePoolAddress: poolAddress,
              status: "pending_pool_init",
            },
          },
        );
    }

    // ========================================
    // STEP: CONFIRM POOL INIT
    // ========================================
    if (step === "confirm_init") {
      const signedTxnBytes = signedTxns.map(
        (txn) => new Uint8Array(Buffer.from(txn, "base64")),
      );
      const { txid } = await algodClient
        .sendRawTransaction(signedTxnBytes)
        .do();
      await waitForConfirmation(txid, 15);

      const poolAppId = Number(ipAsset.revenuePoolAppId);
      const appInfo = await algodClient.getApplicationByID(poolAppId).do();
      const globalState = appInfo.params?.["global-state"] || [];

      let revenueTokenId = null;
      for (const item of globalState) {
        const key = Buffer.from(item.key, "base64").toString();
        if (key === "rev_token_id") revenueTokenId = Number(item.value.uint);
      }

      await db
        .collection("ip_assets")
        .updateOne(
          { id: ipAssetId },
          {
            $set: {
              revenueTokenAssetId: revenueTokenId,
              status: "pending_nft_mint",
            },
          },
        );

      // CRITICAL ADDITION: Create NFT Txn for the final step
      const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
        sender: creatorAddress,
        total: 1,
        decimals: 0,
        defaultFrozen: false,
        unitName: "IPNFT",
        assetName: ipAsset.name.substring(0, 32),
        assetURL: ipAsset.metadataUrl,
        suggestedParams,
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

      // Create NFT Txn for next step
      const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
        sender: creatorAddress,
        total: 1,
        decimals: 0,
        defaultFrozen: false,
        unitName: "IPNFT",
        assetName: ipAsset.name.substring(0, 32),
        assetURL: ipAsset.metadataUrl,
        suggestedParams,
      });

      return NextResponse.json(
        safeJson({
          success: true,
          step: "mint_nft",
          transaction: Buffer.from(
            algosdk.encodeUnsignedTransaction(nftTxn),
          ).toString("base64"),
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
      const nftAssetId = Number(confirmedTxn["asset-index"]);

      await db
        .collection("ip_assets")
        .updateOne(
          { id: ipAssetId },
          { $set: { nftAssetId, status: "minted", mintedAt: new Date() } },
        );

      return NextResponse.json(
        safeJson({ success: true, step: "complete", nftAssetId }),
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
} // This is the final closing brace for the PUT function. Ensure nothing is below this.
