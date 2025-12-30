import { NextResponse } from "next/server";
import algosdk from "algosdk";
import { getAlgodClient, getTransactionParams, waitForConfirmation } from "@/lib/algorand";
import { connectToDatabase } from "@/lib/mongodb";
import { verifyToken } from "@/lib/auth";
import { uploadFileToPinata, uploadJsonToPinata, createARC3Metadata } from "@/lib/pinata";
import { safeJson } from "@/lib/utils";
import fs from "fs";
import path from "path";
import crypto from "crypto";

const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || "10458941");

// --- HELPER: Safe Uint64 Encoding ---
// Bypasses algosdk's strict type checking/BigInt issues by manually writing bytes.
function encodeUint64(num) {
  const buf = Buffer.alloc(8);
  const high = Math.floor(num / 0x100000000);
  const low = num % 0x100000000;
  buf.writeUInt32BE(high, 0);
  buf.writeUInt32BE(low, 4);
  return new Uint8Array(buf);
}

function getPoolPrograms() {
  const contractsDir = path.join(process.cwd(), "contracts");
  return {
    approvalTeal: fs.readFileSync(path.join(contractsDir, "revenue_pool_v2_approval.teal"), "utf8"),
    clearTeal: fs.readFileSync(path.join(contractsDir, "revenue_pool_v2_clear.teal"), "utf8"),
  };
}

async function compileTeal(tealSource) {
  const client = getAlgodClient();
  const compiled = await client.compile(tealSource).do();
  return new Uint8Array(Buffer.from(compiled.result, "base64"));
}

export async function POST(request) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.substring(7) || request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Auth required" }, { status: 401 });
    const decoded = verifyToken(token);

    const { db } = await connectToDatabase();

    // --- WALLET SWITCH FIX ---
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

    const platformWallet = process.env.METAWORK_PLATFORM_WALLET || "WNXGR6DCD4FWCK62JHWNI6OE37XMJGZFHO42FYFEGW5P3G4MYO4AJYJGTI";
    if (stakeholders.length === 0) {
      stakeholders = [
        { address: user.walletAddress, percentage: 80, name: "Creator" },
        { address: platformWallet, percentage: 20, name: "Platform" },
      ];
    } else {
      const platformExists = stakeholders.some(s => s.address === platformWallet);
      if (!platformExists) {
        const total = stakeholders.reduce((sum, s) => sum + s.percentage, 0);
        const platPct = Math.max(20, 100 - total);
        if (platPct > 0) {
           if (total + platPct > 100) {
             const scale = (100 - platPct) / total;
             stakeholders = stakeholders.map(s => ({...s, percentage: s.percentage * scale}));
           }
           stakeholders.push({ address: platformWallet, percentage: platPct, name: "Platform" });
        }
      }
    }

    // Normalize to 100
    const totalPct = stakeholders.reduce((sum, s) => sum + s.percentage, 0);
    if (Math.abs(totalPct - 100) > 0.001) {
      stakeholders[0].percentage += (100 - totalPct);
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

    // Deploy Txn
    const ipAssetId = `ip_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const { approvalTeal, clearTeal } = getPoolPrograms();
    const [approval, clear] = await Promise.all([compileTeal(approvalTeal), compileTeal(clearTeal)]);
    const params = await getTransactionParams();

    const deployTxn = algosdk.makeApplicationCreateTxnFromObject({
      sender: user.walletAddress,
      suggestedParams: { ...params, fee: 2000, flatFee: true },
      onComplete: algosdk.OnApplicationComplete.NoOpOC,
      approvalProgram: approval,
      clearProgram: clear,
      numGlobalByteSlices: 2, numGlobalInts: 5, numLocalByteSlices: 0, numLocalInts: 1
    });

    const ipAsset = {
      id: ipAssetId, name, description, category,
      imageUrl: imgRes.ipfsUrl, metadataUrl: metaRes.ipfsUrl, metadataHash,
      ownerId: decoded.userId, ownerWallet: user.walletAddress,
      stakeholders, status: "pending_pool_deploy", createdAt: new Date()
    };
    await db.collection("ip_assets").insertOne(ipAsset);

    return NextResponse.json(safeJson({
      success: true, step: "deploy_pool", ipAssetId, ipAsset,
      transaction: Buffer.from(algosdk.encodeUnsignedTransaction(deployTxn)).toString("base64")
    }));

  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const authHeader = request.headers.get("authorization");
    const token = authHeader?.substring(7) || request.cookies.get("auth_token")?.value;
    if (!token) return NextResponse.json({ error: "Auth required" }, { status: 401 });

    const { step, ipAssetId, signedTxn, signedTxns } = await request.json();
    const { db } = await connectToDatabase();
    const algodClient = getAlgodClient();
    const suggestedParams = await getTransactionParams();

    const decoded = verifyToken(token);
    const ipAsset = await db.collection("ip_assets").findOne({ id: ipAssetId, ownerId: decoded.userId });
    if (!ipAsset) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const creatorAddress = ipAsset.ownerWallet;

    if (step === "confirm_deploy") {
      const { txid } = await algodClient.sendRawTransaction(new Uint8Array(Buffer.from(signedTxn, "base64"))).do();
      const confirmed = await waitForConfirmation(txid, 15);

      const rawAppId = confirmed["application-index"] ?? confirmed["created-application-index"] ?? confirmed.applicationIndex ?? confirmed.createdApplicationIndex;
      const poolAppId = Number(rawAppId);

      // SAFETY CHECK
      if (!poolAppId || isNaN(poolAppId)) {
        console.error("Failed to get poolAppId", confirmed);
        throw new Error("Failed to retrieve App ID from transaction confirmation.");
      }

      await db.collection("ip_assets").updateOne(
        { id: ipAssetId }, 
        { $set: { revenuePoolAppId: poolAppId, revenuePoolAddress: algosdk.getApplicationAddress(poolAppId), status: "pending_pool_init" } }
      );

      const stakeholders = ipAsset.stakeholders || [];
      const txns = [];
      const flatParams = { ...suggestedParams, flatFee: true };

      txns.push(algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        sender: creatorAddress, receiver: algosdk.getApplicationAddress(poolAppId), amount: 500000, 
        suggestedParams: { ...flatParams, fee: 1000 }
      }));
      txns.push(algosdk.makeApplicationNoOpTxnFromObject({
        sender: creatorAddress, appIndex: poolAppId,
        appArgs: [new Uint8Array(Buffer.from("init")), new Uint8Array(Buffer.from(ipAssetId))],
        suggestedParams: { ...flatParams, fee: 1000 }
      }));
      txns.push(algosdk.makeApplicationNoOpTxnFromObject({
        sender: creatorAddress, appIndex: poolAppId,
        appArgs: [new Uint8Array(Buffer.from("create_tokens")), new Uint8Array(Buffer.from(`${ipAsset.name} Rev`)), new Uint8Array(Buffer.from("REV"))],
        suggestedParams: { ...flatParams, fee: 2000 }
      }));

      for (const s of stakeholders) {
        // Safe conversion using custom helper
        const val = parseFloat(s.percentage) || 0;
        const basisPoints = Math.round(val * 100);

        txns.push(algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress, appIndex: poolAppId,
          appArgs: [
            new Uint8Array(Buffer.from("set_stakeholder")), 
            algosdk.decodeAddress(s.address).publicKey, 
            encodeUint64(basisPoints) // Custom helper
          ],
          boxes: [{ appIndex: poolAppId, name: Buffer.concat([Buffer.from("stk_"), algosdk.decodeAddress(s.address).publicKey]) }],
          suggestedParams: { ...flatParams, fee: 2000 }
        }));
      }
      algosdk.assignGroupID(txns);

      // Return poolAppId here too, just in case
      return NextResponse.json(safeJson({
        success: true, step: "init_pool",
        poolAppId, 
        transactions: txns.map(t => Buffer.from(algosdk.encodeUnsignedTransaction(t)).toString("base64")),
        transactionCount: txns.length
      }));
    }

    if (step === "confirm_init") {
      const signedBytes = signedTxns.map(t => new Uint8Array(Buffer.from(t, "base64")));
      const { txid } = await algodClient.sendRawTransaction(signedBytes).do();
      await waitForConfirmation(txid, 15);

      const poolAppId = Number(ipAsset.revenuePoolAppId);
      let revenueTokenId = null;
      for(let i=0; i<5; i++) {
        try {
          await new Promise(r => setTimeout(r, 1000));
          const info = await algodClient.getApplicationByID(poolAppId).do();
          const state = info.params?.["global-state"] || [];
          const item = state.find(k => Buffer.from(k.key, "base64").toString() === "rev_token_id");
          if(item?.value?.uint) { revenueTokenId = Number(item.value.uint); break; }
        } catch(e) {}
      }

      if (revenueTokenId) {
        await db.collection("ip_assets").updateOne({ id: ipAssetId }, { $set: { revenueTokenAssetId: revenueTokenId, status: "pending_nft_mint" } });
      }

      const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
        sender: creatorAddress, total: 1, decimals: 0, defaultFrozen: false,
        unitName: "IPNFT", assetName: ipAsset.name.substring(0,32), assetURL: ipAsset.metadataUrl,
        suggestedParams: { ...suggestedParams, flatFee: true, fee: 1000 }
      });

      return NextResponse.json(safeJson({
        success: true, step: "mint_nft",
        transaction: Buffer.from(algosdk.encodeUnsignedTransaction(nftTxn)).toString("base64")
      }));
    }

    if (step === "confirm_nft") {
      const { txid } = await algodClient.sendRawTransaction(new Uint8Array(Buffer.from(signedTxn, "base64"))).do();
      const confirmed = await waitForConfirmation(txid, 15);

      const rawAssetId = confirmed["asset-index"] ?? confirmed["created-asset-index"] ?? confirmed.assetIndex ?? confirmed.createdAssetIndex;
      const nftAssetId = Number(rawAssetId);

      let revenueTokenId = ipAsset.revenueTokenAssetId;
      if (!revenueTokenId && ipAsset.revenuePoolAppId) {
        try {
           const acct = await algodClient.accountInformation(algosdk.getApplicationAddress(Number(ipAsset.revenuePoolAppId))).do();
           if (acct['created-assets']?.length) revenueTokenId = Number(acct['created-assets'][0].index);
        } catch(e) {}
      }

      const update = { nftAssetId, status: "minted", mintedAt: new Date() };
      if (revenueTokenId) { update.revenueTokenAssetId = revenueTokenId; update.revenueTokenId = revenueTokenId; }

      await db.collection("ip_assets").updateOne({ id: ipAssetId }, { $set: update });

      // FIX: RETURN ALL IDs SO FRONTEND CAN REDIRECT
      return NextResponse.json(safeJson({ 
        success: true, 
        step: "complete", 
        nftAssetId,
        revenuePoolAppId: ipAsset.revenuePoolAppId, // Required for redirect
        poolAppId: ipAsset.revenuePoolAppId, // Alias
        revenueTokenId,
        ipAssetId
      }));
    }

    return NextResponse.json({ error: "Invalid step" }, { status: 400 });

  } catch (error) {
    console.error("Mint V2 Error:", error);
    let msg = error.message;
    if (msg.includes("overspend")) msg = "Insufficient ALGO balance.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}