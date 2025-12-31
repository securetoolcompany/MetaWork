import algosdk from 'algosdk';
import { getAlgodClient, getTransactionParams } from './algorand';

// Global Pool App ID
export const GLOBAL_POOL_APP_ID = parseInt(process.env.NEXT_PUBLIC_REVENUE_POOL_APP_ID || '0');
const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || '10458941');

/**
 * Helper: Safe Uint64 Encoding
 * Handles Number/BigInt/String conversion to prevent "Input is not a 64-bit unsigned integer" errors.
 */
export function encodeUint64(num) {
  try {
    if (num === undefined || num === null || isNaN(Number(num))) {
      throw new Error(`Invalid input for encodeUint64: ${num}`);
    }
    return algosdk.encodeUint64(BigInt(Math.floor(Number(num))));
  } catch (e) {
    // Fallback: Manual Buffer writing if algosdk fails
    const buf = Buffer.alloc(8);
    const big = BigInt(Math.floor(Number(num) || 0));
    buf.writeBigUInt64BE(big);
    return new Uint8Array(buf);
  }
}

/**
 * Helper: Encode allocations into bytes [Addr(32) + Amount(8)]...
 */
function encodeAllocations(stakeholders) {
  const buffers = [];
  for (const s of stakeholders) {
    const addr = algosdk.decodeAddress(s.address).publicKey;
    // Safely encode percentage
    const val = Math.round(parseFloat(s.percentage) || 0);
    const amount = encodeUint64(val); 
    buffers.push(addr);
    buffers.push(amount);
  }
  return Buffer.concat(buffers);
}

export function getProductBoxKey(productId) {
  return new Uint8Array(Buffer.from(productId));
}

/**
 * Create Minting Flow - Step 1: Mint NFT
 */
export async function createCompleteMintingFlow(creatorAddress, nftParams, stakeholders) {
  const { name, unitName, metadataUrl, metadataHash, ipAssetId } = nftParams;
  const suggestedParams = await getTransactionParams();

  const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
    sender: creatorAddress,
    total: 1n,
    decimals: 0,
    defaultFrozen: false,
    manager: creatorAddress,
    reserve: creatorAddress,
    unitName: unitName.substring(0, 8),
    assetName: name.substring(0, 32),
    assetURL: metadataUrl.substring(0, 96),
    assetMetadataHash: metadataHash ? new Uint8Array(Buffer.from(metadataHash, 'base64').slice(0, 32)) : undefined,
    suggestedParams
  });

  return {
    mintingTransactions: [Buffer.from(algosdk.encodeUnsignedTransaction(nftTxn)).toString('base64')],
    stakeholders, 
    message: 'Sign to mint your IP Ownership NFT'
  };
}

/**
 * Create Pool Setup - Step 2: Create Pool in Global App
 */
export async function createPoolSetupTransactions(creatorAddress, nftAssetId, ipAssetId, stakeholders, poolAppId = GLOBAL_POOL_APP_ID) {
  const suggestedParams = await getTransactionParams();

  if (!poolAppId) throw new Error("GLOBAL_POOL_APP_ID is not set");

  // Calculate MBR
  const productIdBytes = Buffer.from(ipAssetId);
  const boxSize = 64 + (stakeholders.length * 40);
  const boxMBR = 2500 + 400 * (productIdBytes.length + boxSize);
  const asaMBR = 100000; 
  const fees = 3000; 
  const totalCost = boxMBR + asaMBR + fees;

  // Tx 1: Payment
  const payTxn = algosdk.makePaymentTxnWithSuggestedParamsFromObject({
    sender: creatorAddress,
    receiver: algosdk.getApplicationAddress(poolAppId),
    amount: totalCost,
    suggestedParams
  });

  // Tx 2: App Call (create_pool)
  // Use SAFE encodeUint64 for nftAssetId
  const appArgs = [
    new Uint8Array(Buffer.from('create_pool')),
    new Uint8Array(Buffer.from(ipAssetId)),
    encodeUint64(nftAssetId), 
    new Uint8Array(Buffer.from(`Rev ${ipAssetId.slice(-4)}`)),
    new Uint8Array(Buffer.from('REV')),
    new Uint8Array(encodeAllocations(stakeholders))
  ];

  const appTxn = algosdk.makeApplicationNoOpTxnFromObject({
    sender: creatorAddress,
    appIndex: poolAppId,
    appArgs,
    boxes: [{ appIndex: poolAppId, name: new Uint8Array(Buffer.from(ipAssetId)) }], 
    suggestedParams
  });

  const txns = [payTxn, appTxn];
  algosdk.assignGroupID(txns);

  return {
    step: 'create_pool',
    transactions: txns.map(t => Buffer.from(algosdk.encodeUnsignedTransaction(t)).toString('base64')),
    poolAppId,
    message: `Sign to launch Revenue Pool (~${totalCost/1e6} ALGO)`
  };
}