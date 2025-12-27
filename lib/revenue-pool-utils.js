import algosdk from 'algosdk';
import { getAlgodClient, getTransactionParams, waitForConfirmation } from './algorand';
import fs from 'fs';
import path from 'path';

// USDC Asset ID on Algorand Testnet
const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || '10458941');

// Platform wallet for clawback authority
const PLATFORM_WALLET = process.env.METAWORK_PLATFORM_WALLET || 'WNXGR6DCD4FWCK62JHWNI6OE37XMJGZFHO42FYFEGW5P3G4MYO4AJYJGTI';

/**
 * Compile TEAL source to bytecode
 */
async function compileTeal(tealSource) {
  const algodClient = getAlgodClient();
  const compiled = await algodClient.compile(tealSource).do();
  return new Uint8Array(Buffer.from(compiled.result, 'base64'));
}

/**
 * Get compiled Revenue Pool programs
 */
function getPoolPrograms() {
  const contractsDir = path.join(process.cwd(), 'contracts');
  const approvalTeal = fs.readFileSync(path.join(contractsDir, 'revenue_pool_approval.teal'), 'utf8');
  const clearTeal = fs.readFileSync(path.join(contractsDir, 'revenue_pool_clear.teal'), 'utf8');
  return { approvalTeal, clearTeal };
}

/**
 * Create a complete IP minting + Revenue Pool setup transaction group
 * 
 * This creates ALL transactions needed in sequence:
 * Group 1 (Minting):
 *   1. Create IP NFT (goes to creator)
 *   2. Create Revenue Tokens (goes to creator temporarily)
 * 
 * Group 2 (Pool Setup - to be signed after Group 1 confirms):
 *   3. Deploy Revenue Pool contract
 *   4. Fund pool with ALGO
 *   5. Initialize pool
 *   6. Pool opts-in to Revenue Token + USDC
 *   7. Transfer ALL 100 tokens from creator to pool
 *   8+ Set stakeholder allocations
 * 
 * The creator MUST sign all transactions. If they only sign Group 1,
 * the platform has CLAWBACK authority to forcibly move tokens to the pool.
 * 
 * @param {string} creatorAddress - The creator's wallet address
 * @param {object} nftParams - NFT parameters (name, metadataUrl, etc.)
 * @param {Array} stakeholders - Stakeholder allocations [{address, percentage}, ...]
 * @returns {Promise<object>} Transaction groups and metadata
 */
export async function createCompleteMintingFlow(creatorAddress, nftParams, stakeholders) {
  const {
    name,
    unitName,
    metadataUrl,
    metadataHash,
    ipAssetId
  } = nftParams;

  const suggestedParams = await getTransactionParams();
  
  // ========================================
  // GROUP 1: Create NFT + Revenue Tokens
  // ========================================
  
  // Transaction 1: Create IP Ownership NFT
  const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
    sender: creatorAddress,
    total: 1n,
    decimals: 0,
    defaultFrozen: false,
    manager: creatorAddress,
    reserve: creatorAddress,
    freeze: undefined,
    clawback: undefined, // NFT doesn't need clawback
    unitName: unitName.substring(0, 8),
    assetName: name.substring(0, 32),
    assetURL: metadataUrl.substring(0, 96),
    assetMetadataHash: metadataHash ? new Uint8Array(Buffer.from(metadataHash, 'base64').slice(0, 32)) : undefined,
    suggestedParams
  });
  
  // Transaction 2: Create Revenue Tokens WITH CLAWBACK
  // Platform has clawback authority to force tokens to pool if creator doesn't comply
  const revTokenTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
    sender: creatorAddress,
    total: 100n, // 100 tokens (no decimals for simplicity)
    decimals: 0,
    defaultFrozen: false,
    manager: PLATFORM_WALLET, // Platform manages the token
    reserve: undefined,
    freeze: PLATFORM_WALLET, // Platform can freeze if needed
    clawback: PLATFORM_WALLET, // CRITICAL: Platform can force transfer
    unitName: `REV${(ipAssetId || 'IP').substring(0, 4).toUpperCase()}`,
    assetName: `${name} Revenue`.substring(0, 32),
    assetURL: metadataUrl.substring(0, 96),
    suggestedParams
  });
  
  // Group 1 transactions
  const group1Txns = [nftTxn, revTokenTxn];
  algosdk.assignGroupID(group1Txns);
  
  // Encode Group 1 for signing
  const group1Base64 = group1Txns.map(txn => 
    Buffer.from(algosdk.encodeUnsignedTransaction(txn)).toString('base64')
  );
  
  return {
    mintingTransactions: group1Base64,
    mintingTxnIds: group1Txns.map(t => t.txID()),
    nftTxnIndex: 0,
    revTokenTxnIndex: 1,
    clawbackAuthority: PLATFORM_WALLET,
    stakeholders,
    // Pool setup transactions will be created AFTER minting confirms
    // because we need the actual Revenue Token Asset ID
    message: 'Sign these transactions to mint your IP. Tokens will be transferred to the Revenue Pool automatically.'
  };
}

/**
 * Create pool setup transactions AFTER minting is confirmed
 * This should be called immediately after the user signs the minting transactions
 * 
 * @param {string} creatorAddress - Creator's wallet
 * @param {number} revenueTokenId - The confirmed Revenue Token Asset ID
 * @param {string} ipAssetId - Database IP asset ID
 * @param {Array} stakeholders - Stakeholder allocations
 * @returns {Promise<object>} Pool setup transactions
 */
export async function createPoolSetupTransactions(creatorAddress, revenueTokenId, ipAssetId, stakeholders) {
  const suggestedParams = await getTransactionParams();
  
  // Get compiled pool programs
  const { approvalTeal, clearTeal } = getPoolPrograms();
  const [approvalProgram, clearProgram] = await Promise.all([
    compileTeal(approvalTeal),
    compileTeal(clearTeal)
  ]);
  
  // Transaction 1: Deploy Revenue Pool contract
  const deployTxn = algosdk.makeApplicationCreateTxnFromObject({
    sender: creatorAddress,
    suggestedParams: { ...suggestedParams, fee: 2000 },
    onComplete: algosdk.OnApplicationComplete.NoOpOC,
    approvalProgram,
    clearProgram,
    numGlobalByteSlices: 2,
    numGlobalInts: 4,
    numLocalByteSlices: 0,
    numLocalInts: 1,
    extraPages: 0
  });
  
  // We need app ID for subsequent transactions
  // In a real implementation, we'd use inner transactions or a factory pattern
  // For now, we return the deploy txn and handle the rest after it confirms
  
  const deployTxnBase64 = Buffer.from(algosdk.encodeUnsignedTransaction(deployTxn)).toString('base64');
  
  return {
    step: 'deploy_pool',
    transaction: deployTxnBase64,
    txnId: deployTxn.txID(),
    revenueTokenId,
    ipAssetId,
    stakeholders,
    message: 'Sign to deploy the Revenue Pool contract'
  };
}

/**
 * Create finalization transactions after pool is deployed
 * 
 * @param {string} creatorAddress - Creator's wallet
 * @param {number} appId - Deployed pool app ID
 * @param {string} appAddress - Pool application address
 * @param {number} revenueTokenId - Revenue Token Asset ID
 * @param {string} ipAssetId - Database IP ID
 * @param {Array} stakeholders - Stakeholder allocations
 */
export async function createPoolFinalizationTransactions(
  creatorAddress, 
  appId, 
  appAddress,
  revenueTokenId, 
  ipAssetId, 
  stakeholders
) {
  const suggestedParams = await getTransactionParams();
  const transactions = [];
  
  // Transaction 1: Fund pool with ALGO for minimum balance
  transactions.push(algosdk.makePaymentTxnWithSuggestedParamsFromObject({
    sender: creatorAddress,
    receiver: appAddress,
    amount: 400000, // 0.4 ALGO
    suggestedParams
  }));
  
  // Transaction 2: Initialize pool
  transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
    sender: creatorAddress,
    suggestedParams,
    appIndex: appId,
    appArgs: [
      new Uint8Array(Buffer.from('init')),
      new Uint8Array(Buffer.from(ipAssetId)),
      algosdk.encodeUint64(revenueTokenId)
    ]
  }));
  
  // Transaction 3: Pool opts-in to assets
  transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
    sender: creatorAddress,
    suggestedParams,
    appIndex: appId,
    appArgs: [
      new Uint8Array(Buffer.from('opt_in_assets'))
    ],
    foreignAssets: [revenueTokenId, USDC_ASSET_ID]
  }));
  
  // Transaction 4: Transfer ALL 100 tokens to pool
  transactions.push(algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
    sender: creatorAddress,
    receiver: appAddress,
    amount: 100, // All 100 revenue tokens
    assetIndex: revenueTokenId,
    suggestedParams
  }));
  
  // Transactions 5+: Set stakeholder allocations
  for (const stakeholder of stakeholders) {
    transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
      sender: creatorAddress,
      suggestedParams: { ...suggestedParams, fee: 2000 },
      appIndex: appId,
      appArgs: [
        new Uint8Array(Buffer.from('set_stakeholder')),
        algosdk.decodeAddress(stakeholder.address).publicKey,
        algosdk.encodeUint64(stakeholder.percentage)
      ],
      boxes: [
        { 
          appIndex: appId, 
          name: Buffer.concat([
            Buffer.from('stk_'), 
            algosdk.decodeAddress(stakeholder.address).publicKey
          ]) 
        }
      ]
    }));
  }
  
  // Group all transactions
  algosdk.assignGroupID(transactions);
  
  // Encode for signing
  const txnsBase64 = transactions.map(txn => 
    Buffer.from(algosdk.encodeUnsignedTransaction(txn)).toString('base64')
  );
  
  return {
    step: 'finalize_pool',
    transactions: txnsBase64,
    transactionCount: transactions.length,
    appId,
    appAddress,
    message: `Sign ${transactions.length} transactions to finalize the Revenue Pool`
  };
}

/**
 * Use clawback to force transfer tokens to pool
 * Called by platform if creator doesn't complete pool setup
 * 
 * @param {string} platformPrivateKey - Platform's private key (server-side only)
 * @param {string} creatorAddress - Creator's address (has the tokens)
 * @param {string} poolAddress - Revenue Pool address
 * @param {number} revenueTokenId - Revenue Token Asset ID
 * @param {number} amount - Amount to transfer
 */
export async function forceTransferToPool(
  platformPrivateKey,
  creatorAddress,
  poolAddress,
  revenueTokenId,
  amount
) {
  const suggestedParams = await getTransactionParams();
  const algodClient = getAlgodClient();
  
  // Clawback transaction - platform forces transfer from creator to pool
  const clawbackTxn = algosdk.makeAssetTransferTxnWithSuggestedParamsFromObject({
    sender: PLATFORM_WALLET,
    receiver: poolAddress,
    assetSender: creatorAddress, // The account to clawback from
    amount,
    assetIndex: revenueTokenId,
    suggestedParams
  });
  
  // Sign with platform key
  const secretKey = algosdk.mnemonicToSecretKey(platformPrivateKey).sk;
  const signedTxn = clawbackTxn.signTxn(secretKey);
  
  // Submit
  const { txid } = await algodClient.sendRawTransaction(signedTxn).do();
  await waitForConfirmation(txid, 10);
  
  return { txId: txid, success: true };
}

export {
  PLATFORM_WALLET,
  USDC_ASSET_ID
};
