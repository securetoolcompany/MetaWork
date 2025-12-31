import { NextResponse } from "next/server";
import algosdk from "algosdk";
import { getAlgodClient, waitForConfirmation } from "@/lib/algorand";
import { connectToDatabase } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { uploadFileToPinata, uploadJsonToPinata, createARC3Metadata } from "@/lib/pinata";
import { createCompleteMintingFlow, createPoolSetupTransactions, GLOBAL_POOL_APP_ID } from "@/lib/revenue-pool-utils";
import { safeJson } from "@/lib/utils";
import crypto from "crypto";

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.substring(7) || request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Auth required" }, { status: 401 });
    const decoded = verifyToken(token);

    const { db } = await connectToDatabase();
    const formData = await request.formData();
    const connectedWallet = formData.get("walletAddress"); 
    let user = await db.collection("users").findOne({ id: decoded.userId });

    if (connectedWallet && user.walletAddress !== connectedWallet) {
      await db.collection("users").updateOne({ id: decoded.userId }, { $set: { walletAddress: connectedWallet } });
      user.walletAddress = connectedWallet;
    }

    if (!user?.walletAddress) return NextResponse.json({ error: "Wallet required" }, { status: 400 });

    const name = formData.get("name");
    const description = formData.get("description");
    const category = formData.get("category");
    const imageFile = formData.get("image");

    if (!name || !imageFile) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    // Parse stakeholders
    let stakeholders = [];
    try {
      const raw = formData.get("stakeholders");
      stakeholders = raw ? JSON.parse(raw) : [];
      stakeholders = stakeholders.map(s => ({
        ...s,
        percentage: Math.max(0, parseFloat(s.percentage) || 0) 
      }));
    } catch (e) {}

    // Ensure platform share exists
    const platformWallet = process.env.METAWORK_PLATFORM_WALLET || "WNXGR6DCD4FWCK62JHWNI6OE37XMJGZFHO42FYFEGW5P3G4MYO4AJYJGTI";
    if (stakeholders.length === 0) {
      stakeholders = [
        { address: user.walletAddress, percentage: 80, name: "Creator" },
        { address: platformWallet, percentage: 20, name: "Platform" },
      ];
    }

    // IPFS
    const imageBuf = Buffer.from(await imageFile.arrayBuffer());
    const imgRes = await uploadFileToPinata(imageBuf, name + "_img");
    const meta = createARC3Metadata({ 
        name, description, imageUrl: imgRes.ipfsUrl, category, 
        creator: user.walletAddress 
    });
    const metaRes = await uploadJsonToPinata(meta, name + "_meta");
    const metadataHash = crypto.createHash("sha256").update(JSON.stringify(meta)).digest("base64");

    const ipAssetId = `ip_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    // STEP 1: PREPARE NFT MINT TXN
    const flowData = await createCompleteMintingFlow(
        user.walletAddress,
        { name, unitName: "IPNFT", metadataUrl: metaRes.ipfsUrl, metadataHash, ipAssetId },
        stakeholders
    );

    const ipAsset = {
      id: ipAssetId, name, description, category,
      imageUrl: imgRes.ipfsUrl, metadataUrl: metaRes.ipfsUrl, metadataHash,
      ownerId: decoded.userId, ownerWallet: user.walletAddress,
      stakeholders, status: "pending_nft_mint", createdAt: new Date()
    };
    await db.collection("ip_assets").insertOne(ipAsset);

    return NextResponse.json(safeJson({
      success: true, 
      step: "mint_nft", 
      ipAssetId, 
      transaction: flowData.mintingTransactions[0] 
    }));

  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { step, ipAssetId, signedTxn, signedTxns } = await request.json();
    const { db } = await connectToDatabase();
    const algodClient = getAlgodClient();

    const ipAsset = await db.collection("ip_assets").findOne({ id: ipAssetId });
    if (!ipAsset) return NextResponse.json({ error: "Not found" }, { status: 404 });

    // HANDLE NFT CONFIRMATION -> GENERATE POOL CREATE TXNS
    if (step === "confirm_nft") {
      console.log(`Submitting NFT Mint Transaction...`);
      const { txid } = await algodClient.sendRawTransaction(new Uint8Array(Buffer.from(signedTxn, "base64"))).do();
      console.log(`Tx Submitted: ${txid}, Waiting for confirmation...`);

      const confirmed = await waitForConfirmation(txid, 10);
      console.log("Confirmation Info:", JSON.stringify(confirmed, null, 2));

      // Robust NFT ID Extraction
      let nftAssetId = confirmed["asset-index"];
      if (nftAssetId === undefined) nftAssetId = confirmed["created-asset-index"];

      // FALLBACK: If ID missing, retry fetching pending info after short delay
      if (nftAssetId === undefined || nftAssetId === null) {
         console.warn("Asset ID missing in first confirmation. Retrying fetch...");
         await new Promise(r => setTimeout(r, 2000)); // Wait 2s
         try {
            const retryInfo = await algodClient.pendingTransactionInformation(txid).do();
            console.log("Retry Info:", JSON.stringify(retryInfo, null, 2));
            nftAssetId = retryInfo["asset-index"] ?? retryInfo["created-asset-index"];
         } catch (err) {
            console.error("Retry fetch failed:", err);
         }
      }

      if (nftAssetId === undefined || nftAssetId === null) {
        throw new Error(`Failed to confirm NFT Asset ID for tx ${txid}. Check server logs.`);
      }

      await db.collection("ip_assets").updateOne(
         { id: ipAssetId }, 
         { $set: { nftAssetId: Number(nftAssetId), status: "pending_pool_create" } }
      );

      // GENERATE STEP 2: CREATE POOL GROUP
      const setupData = await createPoolSetupTransactions(
          ipAsset.ownerWallet,
          Number(nftAssetId),
          ipAssetId,
          ipAsset.stakeholders
      );

      return NextResponse.json(safeJson({
        success: true,
        step: "create_pool",
        transactions: setupData.transactions
      }));
    }

    // HANDLE POOL CREATION CONFIRMATION
    if (step === "confirm_pool") {
        console.log(`Submitting Pool Creation Group...`);
        const rawTxns = signedTxns.map(t => new Uint8Array(Buffer.from(t, "base64")));
        const { txid } = await algodClient.sendRawTransaction(rawTxns).do();
        await waitForConfirmation(txid, 10);
        console.log(`Pool Created. Tx: ${txid}`);

        // Fetch Created Revenue Token ID from the Box
        const poolAppId = GLOBAL_POOL_APP_ID;
        let revenueTokenId = 0;

        // Retry logic for Box availability
        for (let i = 0; i < 3; i++) {
           try {
             const boxVal = await algodClient.getApplicationBoxByName(poolAppId, new Uint8Array(Buffer.from(ipAssetId))).do();
             const boxBytes = boxVal.value;
             const view = new DataView(boxBytes.buffer);
             revenueTokenId = Number(BigInt(view.getBigUint64(8, false))); // BigEndian
             if (revenueTokenId > 0) break;
           } catch (e) {
             console.log(`Waiting for box availability (Attempt ${i+1})...`);
             await new Promise(r => setTimeout(r, 1500));
           }
        }

        if (revenueTokenId === 0) throw new Error("Failed to fetch Revenue Token ID from Box");

        await db.collection("ip_assets").updateOne(
            { id: ipAssetId },
            { $set: { 
                revenuePoolAppId: poolAppId,
                revenuePoolAddress: algosdk.getApplicationAddress(poolAppId),
                revenueTokenAssetId: revenueTokenId,
                status: "active"
            }}
        );

        return NextResponse.json(safeJson({ success: true, step: "complete", revenueTokenId }));
    }

    return NextResponse.json({ error: "Invalid step" }, { status: 400 });

  } catch (error) {
    console.error("Error in Mint V2:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}