import { NextResponse } from "next/server";
import algosdk from "algosdk";
import { getAlgodClient } from "@/lib/algorand";
import fs from "fs";
import path from "path";

export async function POST(request) {
    try {
        const { secret, adminMnemonic } = await request.json();
        
        // Simple protection to prevent accidental public access
        // You can change 'setup_init' to a secure string in your .env if preferred
        if (secret !== 'setup_init' && secret !== process.env.ADMIN_SECRET) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const algod = getAlgodClient();
        
        // Use provided mnemonic or fallback to environment variable
        const mnemonic = adminMnemonic || process.env.METAWORK_PLATFORM_MNEMONIC;
        if (!mnemonic) {
            return NextResponse.json({ error: "No admin wallet configured (mnemonic required)" }, { status: 500 });
        }
        
        const adminAccount = algosdk.mnemonicToSecretKey(mnemonic);

        // Define paths to your TEAL contracts
        const approvalPath = path.join(process.cwd(), "contracts/revenue_pool_global_approval.teal");
        const clearPath = path.join(process.cwd(), "contracts/revenue_pool_global_clear.teal");
        
        // Check if files exist
        if (!fs.existsSync(approvalPath) || !fs.existsSync(clearPath)) {
             return NextResponse.json({ 
                 error: "TEAL files not found. Please ensure 'contracts/revenue_pool_global_approval.teal' exists." 
             }, { status: 500 });
        }

        // 1. Compile Contracts
        const approvalData = fs.readFileSync(approvalPath);
        const clearData = fs.readFileSync(clearPath);

        const approvalProgram = await algod.compile(approvalData).do();
        const clearProgram = await algod.compile(clearData).do();

        // 2. Build Deploy Transaction
        const params = await algod.getTransactionParams().do();
        const appTxn = algosdk.makeApplicationCreateTxnFromObject({
            sender: adminAccount.addr,
            onComplete: algosdk.OnApplicationComplete.NoOpOC,
            approvalProgram: new Uint8Array(Buffer.from(approvalProgram.result, "base64")),
            clearProgram: new Uint8Array(Buffer.from(clearProgram.result, "base64")),
            numGlobalByteSlices: 0, 
            numGlobalInts: 0,
            numLocalByteSlices: 0, 
            numLocalInts: 0, // Global pool uses boxes, not local state
            suggestedParams: params
        });

        // 3. Sign & Submit Deployment
        const signed = appTxn.signTxn(adminAccount.sk);
        const { txid } = await algod.sendRawTransaction(signed).do();
        const info = await algosdk.waitForConfirmation(algod, txid, 4);
        
        const appId = info["application-index"];
        const appAddr = algosdk.getApplicationAddress(appId);

        // 4. Fund App with MBR (Minimum Balance Requirement)
        // The app needs ALGO to opt-in to ASAs (USDC) and hold boxes.
        // 0.2 ALGO is a safe starting amount.
        const fundTxn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
            sender: adminAccount.addr,
            receiver: appAddr,
            amount: 200000, // 0.2 ALGO
            suggestedParams: await algod.getTransactionParams().do()
        });
        
        const signedFund = fundTxn.signTxn(adminAccount.sk);
        await algod.sendRawTransaction(signedFund).do();
        await algosdk.waitForConfirmation(algod, fundTxn.txID(), 4);

        return NextResponse.json({ 
            success: true,
            appId: appId, 
            appAddress: appAddr,
            message: "Pool deployed successfully! Please update your .env file."
        });

    } catch (e) {
        console.error("Deployment Error:", e);
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
