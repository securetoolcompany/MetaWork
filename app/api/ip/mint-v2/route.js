import { NextResponse } from "next/server";
import algosdk from "algosdk";
import { getAlgodClient, getTransactionParams, waitForConfirmation } from "@/lib/algorand";
import { connectToDatabase } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { uploadFileToPinata, uploadJsonToPinata, createARC3Metadata } from "@/lib/pinata";
import { safeJson } from "@/lib/utils";
import crypto from "crypto";

// --- HELPER: Safe Uint64 Encoding ---
function encodeUint64(num) {
  try {
    const n = BigInt(Math.floor(Number(num) || 0));
    const buf = Buffer.alloc(8);
    buf.writeBigUInt64BE(n);
    return new Uint8Array(buf);
  } catch (e) {
    console.error("Encoding Error:", e);
    return new Uint8Array(8); 
  }
}

// Helper: Encode Allocations for the Smart Contract
function encodeAllocations(stakeholders) {
  const buffers = [];
  for (const s of stakeholders) {
    const addrStr = String(s.address).trim();
    const addr = algosdk.decodeAddress(addrStr).publicKey;
    const pct = Math.round(parseFloat(s.percentage) || 0);
    buffers.push(addr);
    buffers.push(encodeUint64(pct));
  }
  return Buffer.concat(buffers);
}

export async function POST(request) {
  try {
    // 1. Auth & Input Parsing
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

    const name = formData.get("name");
    const description = formData.get("description");
    const category = formData.get("category");
    const imageFile = formData.get("image");

    if (!name || !imageFile) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

    let stakeholders = [];
    try {
      stakeholders = JSON.parse(formData.get("stakeholders") || "[]");
    } catch (e) {}

    const platformWallet = process.env.METAWORK_PLATFORM_WALLET || "WNXGR6DCD4FWCK62JHWNI6OE37XMJGZFHO42FYFEGW5P3G4MYO4AJYJGTI";
    const hasPlatform = stakeholders.some(s => s.address === platformWallet);
    if (!hasPlatform) {
       if (stakeholders.length === 1 && stakeholders[0].address === user.walletAddress) {
           stakeholders[0].percentage = 80;
       }
       stakeholders.push({ address: platformWallet, percentage: 20, name: "Platform" });
    }

    const imageBuf = Buffer.from(await imageFile.arrayBuffer());
    const imgRes = await uploadFileToPinata(imageBuf, name + "_img");
    const meta = createARC3Metadata({ 
        name, description, imageUrl: imgRes.ipfsUrl, category, 
        creator: user.walletAddress 
    });
    const metaRes = await uploadJsonToPinata(meta, name + "_meta");
    const metadataHash = crypto.createHash("sha256").update(JSON.stringify(meta)).digest("base64");

    const ipAssetId = `ip_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    const params = await getTransactionParams();
    const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
      sender: String(user.walletAddress).trim(),
      total: 1n,
      decimals: 0,
      defaultFrozen: false,
      manager: user.walletAddress,
      reserve: user.walletAddress,
      unitName: "IPNFT",
      assetName: name.substring(0, 32),
      assetURL: metaRes.ipfsUrl,
      assetMetadataHash: new Uint8Array(Buffer.from(metadataHash, 'base64')),
      suggestedParams: params
    });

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
      transaction: Buffer.from(algosdk.encodeUnsignedTransaction(nftTxn)).toString("base64")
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

    // 1. Confirm NFT Mint -> Prepare Pool Creation
    if (step === "confirm_nft") {
      const { txid } = await algodClient.sendRawTransaction(new Uint8Array(Buffer.from(signedTxn, "base64"))).do();
      const confirmed = await waitForConfirmation(txid, 10);
      const nftAssetId = confirmed["asset-index"] ?? confirmed["created-asset-index"];

      const poolAppId = parseInt(process.env.NEXT_PUBLIC_REVENUE_POOL_APP_ID || "0");
      if (!poolAppId) throw new Error("Global Pool App ID not configured (check .env)");

      const ipAsset = await db.collection("ip_assets").findOne({ id: ipAssetId });
      const creatorAddress = String(ipAsset.ownerWallet).trim();

      const boxSize = 64 + (ipAsset.stakeholders.length * 40);
      const keyLen = Buffer.from(ipAssetId).length + 2; // +2 for "p_" prefix
      const mbr = 2500 + 400 * (keyLen + boxSize); 
      const totalCost = mbr + 100000 + 4000; // Box MBR + ASA MBR + Safety

      const params = await getTransactionParams();

      const payTxn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        sender: creatorAddress,
        receiver: algosdk.getApplicationAddress(poolAppId),
        amount: totalCost,
        suggestedParams: params // Fee: 1000
      });

      // Construct box name with prefix "p_"
      const boxName = new Uint8Array(Buffer.concat([Buffer.from("p_"), Buffer.from(ipAssetId)]));

      const appTxn = algosdk.makeApplicationNoOpTxnFromObject({
        sender: creatorAddress,
        appIndex: poolAppId,
        appArgs: [
            new Uint8Array(Buffer.from("create_pool")),
            new Uint8Array(Buffer.from(ipAssetId)),
            encodeUint64(nftAssetId),
            new Uint8Array(Buffer.from(`Rev ${ipAsset.name.substring(0,10)}`)),
            new Uint8Array(Buffer.from("REV")),
            new Uint8Array(encodeAllocations(ipAsset.stakeholders))
        ],
        boxes: [{ appIndex: poolAppId, name: boxName }],
        // CRITICAL FIX: Fee 2000 to cover this txn (1000) + inner asset create (1000)
        suggestedParams: { ...params, fee: 2000, flatFee: true }
      });

      algosdk.assignGroupID([payTxn, appTxn]);

      await db.collection("ip_assets").updateOne(
         { id: ipAssetId }, 
         { $set: { nftAssetId: Number(nftAssetId), status: "pending_pool_create" } }
      );

      return NextResponse.json(safeJson({
        success: true,
        step: "create_pool",
        transactions: [
            Buffer.from(algosdk.encodeUnsignedTransaction(payTxn)).toString("base64"),
            Buffer.from(algosdk.encodeUnsignedTransaction(appTxn)).toString("base64")
        ]
      }));
    }

    // 2. Confirm Pool Creation
    if (step === "confirm_pool") {
        const rawTxns = signedTxns.map(t => new Uint8Array(Buffer.from(t, "base64")));
        const { txid } = await algodClient.sendRawTransaction(rawTxns).do();
        await waitForConfirmation(txid, 10);

        const poolAppId = parseInt(process.env.NEXT_PUBLIC_REVENUE_POOL_APP_ID);

        // Use prefix "p_" when looking up the box
        const boxName = new Uint8Array(Buffer.concat([Buffer.from("p_"), Buffer.from(ipAssetId)]));
        const boxVal = await algodClient.getApplicationBoxByName(poolAppId, boxName).do();

        const boxBytes = boxVal.value;
        const view = new DataView(boxBytes.buffer);
        const revenueTokenId = Number(BigInt(view.getBigUint64(0, false))); // Offset 0 is ASA ID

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
    console.error("Mint Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}