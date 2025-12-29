import { NextResponse } from 'next/server';
import algosdk from 'algosdk';
import { getAlgodClient, getTransactionParams, waitForConfirmation } from '@/lib/algorand';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { uploadFileToPinata, uploadJsonToPinata, createARC3Metadata } from '@/lib/pinata';
import { safeJson } from '@/lib/utils';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const USDC_ASSET_ID = parseInt(process.env.USDC_ASSET_ID || '10458941');

// Get compiled V2 pool programs
function getPoolPrograms() {
  const contractsDir = path.join(process.cwd(), 'contracts');
  const approvalTeal = fs.readFileSync(path.join(contractsDir, 'revenue_pool_v2_approval.teal'), 'utf8');
  const clearTeal = fs.readFileSync(path.join(contractsDir, 'revenue_pool_v2_clear.teal'), 'utf8');
  return { approvalTeal, clearTeal };
}

async function compileTeal(tealSource) {
  const algodClient = getAlgodClient();
  const compiled = await algodClient.compile(tealSource).do();
  return new Uint8Array(Buffer.from(compiled.result, 'base64'));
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
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('auth_token')?.value;
    const token = authHeader?.substring(7) || cookieToken;
    
    if (!token) {
      return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    const { db } = await connectToDatabase();
    const user = await db.collection('users').findOne({ id: decoded.userId });
    
    if (!user?.walletAddress) {
      return NextResponse.json(
        { error: 'Please connect your wallet first' },
        { status: 400 }
      );
    }
    
    const formData = await request.formData();
    const name = formData.get('name');
    const description = formData.get('description');
    const category = formData.get('category');
    const tags = formData.get('tags');
    const licensable = formData.get('licensable') !== 'false';
    const licenseFeeUsd = parseFloat(formData.get('licenseFeeUsd') || '2.50');
    const isPublic = formData.get('isPublic') !== 'false';
    const imageFile = formData.get('image');
    const stakeholdersJson = formData.get('stakeholders');
    
    if (!name || !description || !imageFile) {
      return NextResponse.json(
        { error: 'Name, description, and image are required' },
        { status: 400 }
      );
    }
    
    // Parse stakeholders
    let stakeholders = [];
    try {
      stakeholders = stakeholdersJson ? JSON.parse(stakeholdersJson) : [];
    } catch (e) {
      console.log('No stakeholders provided, using defaults');
    }
    
    // Ensure platform always gets their allocation
    const platformWallet = process.env.METAWORK_PLATFORM_WALLET || 'WNXGR6DCD4FWCK62JHWNI6OE37XMJGZFHO42FYFEGW5P3G4MYO4AJYJGTI';
    
    // Default stakeholders if none provided
    if (stakeholders.length === 0) {
      stakeholders = [
        { address: user.walletAddress, percentage: 80, name: 'Creator' },
        { address: platformWallet, percentage: 20, name: 'Platform' }
      ];
    } else {
      // Ensure platform is included (if not already)
      const platformExists = stakeholders.some(s => s.address === platformWallet);
      if (!platformExists) {
        // Calculate remaining for platform (at least 20%)
        const totalAllocated = stakeholders.reduce((sum, s) => sum + s.percentage, 0);
        const platformPercentage = Math.max(20, 100 - totalAllocated);
        
        if (platformPercentage > 0) {
          // Reduce other allocations proportionally if needed
          if (totalAllocated + platformPercentage > 100) {
            const scale = (100 - platformPercentage) / totalAllocated;
            stakeholders = stakeholders.map(s => ({
              ...s,
              percentage: Math.floor(s.percentage * scale)
            }));
          }
          stakeholders.push({ address: platformWallet, percentage: platformPercentage, name: 'Platform' });
        }
      }
    }
    
    // Ensure total is 100%
    const totalPercentage = stakeholders.reduce((sum, s) => sum + s.percentage, 0);
    if (totalPercentage !== 100) {
      console.warn(`Stakeholder percentages sum to ${totalPercentage}, adjusting...`);
      // Adjust first stakeholder to make total 100%
      stakeholders[0].percentage += (100 - totalPercentage);
    }
    
    console.log('=== Mint V2 Flow ===');
    console.log('Creator:', user.walletAddress);
    console.log('Stakeholders:', stakeholders);
    
    // ========================================
    // STEP 1: Upload to IPFS
    // ========================================
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    const imageResult = await uploadFileToPinata(
      imageBuffer,
      `${name.replace(/\s+/g, '_')}_image.png`,
      { name: `${name} Image` }
    );
    console.log('Image uploaded to IPFS:', imageResult.ipfsUrl);
    
    const metadata = createARC3Metadata({
      name,
      description,
      imageUrl: imageResult.ipfsUrl,
      category,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      creator: user.walletAddress,
      licensable,
      licenseFeeUsd
    });
    
    const metadataResult = await uploadJsonToPinata(
      metadata,
      `${name.replace(/\s+/g, '_')}_metadata.json`
    );
    console.log('Metadata uploaded to IPFS:', metadataResult.ipfsUrl);
    
    const metadataHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(metadata))
      .digest('base64');
    
    // Generate IP asset ID
    const ipAssetId = `ip_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const unitName = name.substring(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'IPNFT';
    
    // ========================================
    // STEP 2: Create transactions for pool deployment
    // ========================================
    const { approvalTeal, clearTeal } = getPoolPrograms();
    const [approvalProgram, clearProgram] = await Promise.all([
      compileTeal(approvalTeal),
      compileTeal(clearTeal)
    ]);
    
    const suggestedParams = await getTransactionParams();
    const creatorAddress = user.walletAddress;
    
    console.log('Creating deploy transaction for creator:', creatorAddress);
    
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
      extraPages: 1
    });
    
    console.log('Deploy transaction created successfully');
    
    const deployTxnBase64 = Buffer.from(algosdk.encodeUnsignedTransaction(deployTxn)).toString('base64');
    
    // Save initial IP asset record
    const ipAsset = {
      id: ipAssetId,
      name,
      description,
      category,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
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
      status: 'pending_pool_deploy',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    await db.collection('ip_assets').insertOne(ipAsset);
    
    return NextResponse.json({
      success: true,
      step: 'deploy_pool',
      ipAssetId,
      ipAsset,
      transaction: deployTxnBase64,
      txnId: deployTxn.txID(),
      stakeholders,
      metadataUrl: metadataResult.ipfsUrl,
      metadataHash,
      unitName,
      message: 'Step 1/3: Sign to deploy your Revenue Pool contract'
    });
    
  } catch (error) {
    console.error('Mint V2 error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to start minting' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/ip/mint-v2
 * Handle subsequent steps after initial deploy
 */
export async function PUT(request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('auth_token')?.value;
    const token = authHeader?.substring(7) || cookieToken;
    
    if (!token) {
      return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    if (!decoded?.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    const body = await request.json();
    const { step, ipAssetId, signedTxn, signedTxns, appId } = body;
    
    const { db } = await connectToDatabase();
    const algodClient = getAlgodClient();
    
    const ipAsset = await db.collection('ip_assets').findOne({ 
      id: ipAssetId,
      ownerId: decoded.userId
    });
    
    if (!ipAsset) {
      return NextResponse.json({ error: 'IP asset not found' }, { status: 404 });
    }
    
    const suggestedParams = await getTransactionParams();
    const creatorAddress = ipAsset.ownerWallet;
    
    // ========================================
    // STEP: SYNC - Check on-chain state and sync DB
    // Called when resuming a pending IP to check if it's already complete on-chain
    // ========================================
    if (step === 'sync') {
      console.log('=== sync step ===');
      console.log('IP Asset:', ipAsset.name, 'Status:', ipAsset.status);
      
      // If no pool deployed yet, nothing to sync
      if (!ipAsset.revenuePoolAppId) {
        return NextResponse.json(safeJson({
          success: true,
          step: 'needs_deploy',
          synced: false,
          message: 'Pool not deployed yet. Start minting process.'
        }));
      }
      
      const poolAppId = Number(ipAsset.revenuePoolAppId);
      const poolAddress = algosdk.getApplicationAddress(poolAppId);
      
      console.log('[Sync] Checking pool:', poolAppId);
      
      // Check on-chain pool state
      let appInfo;
      try {
        appInfo = await algodClient.getApplicationByID(poolAppId).do();
      } catch (err) {
        console.error('[Sync] Pool not found on-chain:', err.message);
        return NextResponse.json(safeJson({
          success: false,
          error: 'Pool contract not found on-chain. It may have been deleted.',
          step: 'pool_not_found'
        }), { status: 404 });
      }
      
      const globalState = appInfo.params?.['global-state'] || [];
      
      let existingTokenId = null;
      let tokensCreated = false;
      let poolInitialized = false;
      
      for (const item of globalState) {
        const key = Buffer.from(item.key, 'base64').toString();
        console.log('[Sync] Global state:', key, '=', item.value.uint);
        
        if (key === 'rev_token_id' && item.value.uint > 0) {
          existingTokenId = Number(item.value.uint);
        }
        if (key === 'tokens_created' && item.value.uint === 1) {
          tokensCreated = true;
        }
        if (key === 'ip_asset_id' || key === 'initialized') {
          poolInitialized = true;
        }
      }
      
      console.log('[Sync] Pool state:', { existingTokenId, tokensCreated, poolInitialized, globalStateKeys: globalState.length });
      
      // Case 1: Pool fully initialized with tokens
      if (existingTokenId && existingTokenId > 0 && tokensCreated) {
        console.log('[Sync] Pool already initialized with token:', existingTokenId);
        
        // Update database
        await db.collection('ip_assets').updateOne(
          { id: ipAssetId },
          { 
            $set: { 
              revenueTokenAssetId: existingTokenId,
              revenueTokenId: existingTokenId,
              revenuePoolAddress: poolAddress,
              status: ipAsset.nftAssetId ? 'minted' : 'pending_nft_mint'
            }
          }
        );
        
        // Check if NFT already exists
        if (ipAsset.nftAssetId && ipAsset.nftAssetId > 0) {
          await db.collection('ip_assets').updateOne(
            { id: ipAssetId },
            { $set: { status: 'minted', mintedAt: ipAsset.mintedAt || new Date() } }
          );
          
          const updatedIP = await db.collection('ip_assets').findOne({ id: ipAssetId });
          
          return NextResponse.json(safeJson({
            success: true,
            step: 'sync_complete',
            synced: true,
            ipAsset: updatedIP,
            nftAssetId: Number(ipAsset.nftAssetId),
            revenueTokenId: existingTokenId,
            revenuePoolAppId: poolAppId,
            message: 'Sync complete: IP already fully minted on-chain'
          }));
        }
        
        // Pool initialized but NFT not minted - create NFT transaction
        const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
          sender: creatorAddress,
          total: 1,
          decimals: 0,
          defaultFrozen: false,
          manager: creatorAddress,
          reserve: creatorAddress,
          freeze: undefined,
          clawback: undefined,
          unitName: ipAsset.name.substring(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'IPNFT',
          assetName: ipAsset.name.substring(0, 32),
          assetURL: ipAsset.metadataUrl.substring(0, 96),
          assetMetadataHash: new Uint8Array(Buffer.from(ipAsset.metadataHash, 'base64').slice(0, 32)),
          suggestedParams
        });
        
        const nftTxnBase64 = Buffer.from(algosdk.encodeUnsignedTransaction(nftTxn)).toString('base64');
        
        return NextResponse.json(safeJson({
          success: true,
          step: 'mint_nft',
          synced: true,
          revenueTokenId: existingTokenId,
          revenuePoolAppId: poolAppId,
          transaction: nftTxnBase64,
          message: 'Sync: Pool already initialized. Sign to mint your IP NFT'
        }));
      }
      
      // Case 2: Pool deployed but not initialized - needs init transactions
      console.log('[Sync] Pool needs initialization');
      
      const stakeholders = ipAsset.stakeholders || [];
      const tokenName = `${ipAsset.name} Revenue`.substring(0, 32);
      const unitName = `REV${(ipAssetId || 'IP').substring(0, 4).toUpperCase()}`;
      
      const transactions = [];
      
      // Check pool balance
      let poolAccount;
      try {
        poolAccount = await algodClient.accountInformation(poolAddress).do();
      } catch (err) {
        console.log('[Sync] Could not fetch pool account:', err.message);
      }
      
      const poolBalance = Number(poolAccount?.amount || 0);
      console.log('[Sync] Pool balance:', poolBalance / 1000000, 'ALGO');
      
      // Fund the pool if needed
      if (poolBalance < 500000) {
        transactions.push(algosdk.makePaymentTxnWithSuggestedParamsFromObject({
          sender: creatorAddress,
          receiver: poolAddress,
          amount: 500000 - poolBalance,
          suggestedParams
        }));
      }
      
      // Initialize pool if not done
      if (globalState.length === 0 || !poolInitialized) {
        transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams,
          appIndex: Number(poolAppId),
          appArgs: [
            new Uint8Array(Buffer.from('init')),
            new Uint8Array(Buffer.from(ipAssetId))
          ]
        }));
      }
      
      // Create tokens if not done
      if (!tokensCreated) {
        transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams: { ...suggestedParams, fee: 2000 },
          appIndex: Number(poolAppId),
          appArgs: [
            new Uint8Array(Buffer.from('create_tokens')),
            new Uint8Array(Buffer.from(tokenName)),
            new Uint8Array(Buffer.from(unitName))
          ]
        }));
      }
      
      // Opt-in to USDC if not done
      const poolAssets = poolAccount?.assets || [];
      const hasUSDC = poolAssets.some(a => Number(a['asset-id']) === USDC_ASSET_ID);
      if (!hasUSDC) {
        transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams,
          appIndex: Number(poolAppId),
          appArgs: [
            new Uint8Array(Buffer.from('opt_in_usdc'))
          ],
          foreignAssets: [USDC_ASSET_ID]
        }));
      }
      
      // Set stakeholder allocations - ensure percentage is coerced to Number to avoid BigInt issues
      for (const stakeholder of stakeholders) {
        const percentageNum = Number(stakeholder.percentage);
        transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams: { ...suggestedParams, fee: 2000 },
          appIndex: Number(poolAppId),
          appArgs: [
            new Uint8Array(Buffer.from('set_stakeholder')),
            algosdk.decodeAddress(stakeholder.address).publicKey,
            algosdk.encodeUint64(percentageNum)
          ],
          boxes: [
            { 
              appIndex: Number(poolAppId), 
              name: Buffer.concat([
                Buffer.from('stk_'), 
                algosdk.decodeAddress(stakeholder.address).publicKey
              ])
            }
          ]
        }));
      }
      
      if (transactions.length === 0) {
        return NextResponse.json(safeJson({
          success: true,
          step: 'sync_complete',
          synced: true,
          message: 'Pool appears initialized but token ID not found. Try repair.'
        }));
      }
      
      algosdk.assignGroupID(transactions);
      
      const txnsBase64 = transactions.map(txn => 
        Buffer.from(algosdk.encodeUnsignedTransaction(txn)).toString('base64')
      );
      
      // Update status
      await db.collection('ip_assets').updateOne(
        { id: ipAssetId },
        { $set: { status: 'pending_pool_init' } }
      );
      
      return NextResponse.json(safeJson({
        success: true,
        step: 'init_pool',
        synced: false,
        appId: poolAppId,
        appAddress: poolAddress,
        transactions: txnsBase64,
        transactionCount: transactions.length,
        message: `Sync: Pool needs initialization. Sign ${transactions.length} transactions.`
      }));
    }
    
    // ========================================
    // STEP: CONFIRM POOL DEPLOY
    // ========================================
    if (step === 'confirm_deploy') {
      console.log('=== confirm_deploy step ===');
      console.log('signedTxn length:', signedTxn?.length);
      
      const signedTxnBytes = new Uint8Array(Buffer.from(signedTxn, 'base64'));
      console.log('signedTxnBytes length:', signedTxnBytes.length);
      
      const { txid } = await algodClient.sendRawTransaction(signedTxnBytes).do();
      console.log('Pool deploy submitted:', txid);
      
      const confirmedTxn = await waitForConfirmation(txid, 15);
      console.log('Confirmed txn keys:', Object.keys(confirmedTxn));
      console.log('Confirmed txn status at round:', confirmedTxn['confirmed-round']?.toString());
      
      // Try multiple possible field names for the app ID and coerce to Number
      const poolAppId = Number(
        confirmedTxn['application-index'] || 
        confirmedTxn.applicationIndex ||
        confirmedTxn['created-application-index'] ||
        confirmedTxn.createdApplicationIndex ||
        0
      );
      
      console.log('Extracted poolAppId:', poolAppId);
      
      if (!poolAppId) {
        console.error('Could not find pool app ID in confirmed transaction');
        throw new Error('Failed to get pool app ID - the application creation transaction may have failed');
      }
      
      const poolAddress = algosdk.getApplicationAddress(poolAppId);
      console.log('Pool deployed:', poolAppId, poolAddress);
      
      // Update database with Number-coerced values
      await db.collection('ip_assets').updateOne(
        { id: ipAssetId },
        { 
          $set: { 
            revenuePoolAppId: Number(poolAppId),
            revenuePoolAddress: poolAddress,
            status: 'pending_pool_init'
          }
        }
      );
      
      // ========================================
      // SYNC-FIRST: Check if pool is already initialized on-chain
      // ========================================
      console.log('[Sync-First] Checking if pool is already initialized...');
      const appInfo = await algodClient.getApplicationByID(poolAppId).do();
      const globalState = appInfo.params?.['global-state'] || [];
      
      let existingTokenId = null;
      let tokensCreated = false;
      
      for (const item of globalState) {
        const key = Buffer.from(item.key, 'base64').toString();
        if (key === 'rev_token_id' && item.value.uint > 0) {
          existingTokenId = Number(item.value.uint);
        }
        if (key === 'tokens_created' && item.value.uint === 1) {
          tokensCreated = true;
        }
      }
      
      console.log('[Sync-First] Pool state check:', { existingTokenId, tokensCreated, globalStateKeys: globalState.length });
      
      // If pool already has tokens, skip init and go straight to NFT minting
      if (existingTokenId && existingTokenId > 0 && tokensCreated) {
        console.log('[Sync-First] Pool already initialized with token:', existingTokenId);
        
        // Update database with existing token ID
        await db.collection('ip_assets').updateOne(
          { id: ipAssetId },
          { 
            $set: { 
              revenueTokenAssetId: existingTokenId,
              revenueTokenId: existingTokenId,
              status: 'pending_nft_mint'
            }
          }
        );
        
        // Check if NFT already exists
        if (ipAsset.nftAssetId && ipAsset.nftAssetId > 0) {
          // Fully synced - mark as minted
          await db.collection('ip_assets').updateOne(
            { id: ipAssetId },
            { $set: { status: 'minted', mintedAt: new Date() } }
          );
          
          const updatedIP = await db.collection('ip_assets').findOne({ id: ipAssetId });
          
          return NextResponse.json(safeJson({
            success: true,
            step: 'sync_complete',
            synced: true,
            ipAsset: updatedIP,
            nftAssetId: Number(ipAsset.nftAssetId),
            revenueTokenId: existingTokenId,
            revenuePoolAppId: Number(poolAppId),
            message: 'Sync complete: IP already fully minted on-chain'
          }));
        }
        
        // Pool initialized but NFT not minted - create NFT transaction
        const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
          sender: creatorAddress,
          total: 1,
          decimals: 0,
          defaultFrozen: false,
          manager: creatorAddress,
          reserve: creatorAddress,
          freeze: undefined,
          clawback: undefined,
          unitName: ipAsset.name.substring(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'IPNFT',
          assetName: ipAsset.name.substring(0, 32),
          assetURL: ipAsset.metadataUrl.substring(0, 96),
          assetMetadataHash: new Uint8Array(Buffer.from(ipAsset.metadataHash, 'base64').slice(0, 32)),
          suggestedParams
        });
        
        const nftTxnBase64 = Buffer.from(algosdk.encodeUnsignedTransaction(nftTxn)).toString('base64');
        
        return NextResponse.json(safeJson({
          success: true,
          step: 'mint_nft',
          synced: true,
          revenueTokenId: existingTokenId,
          transaction: nftTxnBase64,
          message: 'Sync: Pool already initialized. Sign to mint your IP NFT'
        }));
      }
      
      // Pool not initialized - create initialization transactions
      const stakeholders = ipAsset.stakeholders || [];
      const tokenName = `${ipAsset.name} Revenue`.substring(0, 32);
      const unitName = `REV${(ipAssetId || 'IP').substring(0, 4).toUpperCase()}`;
      
      const transactions = [];
      
      // Fund the pool
      transactions.push(algosdk.makePaymentTxnWithSuggestedParamsFromObject({
        sender: creatorAddress,
        receiver: poolAddress,
        amount: 500000, // 0.5 ALGO for min balance
        suggestedParams
      }));
      
      // Initialize pool
      transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
        sender: creatorAddress,
        suggestedParams,
        appIndex: Number(poolAppId),
        appArgs: [
          new Uint8Array(Buffer.from('init')),
          new Uint8Array(Buffer.from(ipAssetId))
        ]
      }));
      
      // Create tokens (pool creates them via inner txn!)
      transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
        sender: creatorAddress,
        suggestedParams: { ...suggestedParams, fee: 2000 },
        appIndex: Number(poolAppId),
        appArgs: [
          new Uint8Array(Buffer.from('create_tokens')),
          new Uint8Array(Buffer.from(tokenName)),
          new Uint8Array(Buffer.from(unitName))
        ]
      }));
      
      // Opt-in to USDC
      transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
        sender: creatorAddress,
        suggestedParams,
        appIndex: Number(poolAppId),
        appArgs: [
          new Uint8Array(Buffer.from('opt_in_usdc'))
        ],
        foreignAssets: [USDC_ASSET_ID]
      }));
      
      // Set stakeholder allocations - ensure percentage is coerced to Number to avoid BigInt issues
      for (const stakeholder of stakeholders) {
        const percentageNum = Number(stakeholder.percentage);
        transactions.push(algosdk.makeApplicationNoOpTxnFromObject({
          sender: creatorAddress,
          suggestedParams: { ...suggestedParams, fee: 2000 },
          appIndex: Number(poolAppId),
          appArgs: [
            new Uint8Array(Buffer.from('set_stakeholder')),
            algosdk.decodeAddress(stakeholder.address).publicKey,
            algosdk.encodeUint64(percentageNum)
          ],
          boxes: [
            { 
              appIndex: Number(poolAppId), 
              name: Buffer.concat([
                Buffer.from('stk_'), 
                algosdk.decodeAddress(stakeholder.address).publicKey
              ])
            }
          ]
        }));
      }
      
      algosdk.assignGroupID(transactions);
      
      const txnsBase64 = transactions.map(txn => 
        Buffer.from(algosdk.encodeUnsignedTransaction(txn)).toString('base64')
      );
      
      return NextResponse.json(safeJson({
        success: true,
        step: 'init_pool',
        appId: Number(poolAppId),
        appAddress: poolAddress,
        transactions: txnsBase64,
        transactionCount: transactions.length,
        message: `Step 2/3: Sign ${transactions.length} transactions to initialize pool and create tokens`
      }));
    }
    
    // ========================================
    // STEP: CONFIRM POOL INIT
    // ========================================
    if (step === 'confirm_init') {
      const signedTxnBytes = signedTxns.map(txn => 
        new Uint8Array(Buffer.from(txn, 'base64'))
      );
      
      const { txid } = await algodClient.sendRawTransaction(signedTxnBytes).do();
      console.log('Pool init submitted:', txid);
      
      await waitForConfirmation(txid, 15);
      
      // Get the token ID from pool state
      const poolAppId = Number(ipAsset.revenuePoolAppId);
      console.log('Fetching app info for pool:', poolAppId);
      
      const appInfo = await algodClient.getApplicationByID(poolAppId).do();
      const globalState = appInfo.params?.['global-state'] || [];
      
      console.log('Pool global state keys:', globalState.map(item => {
        const key = Buffer.from(item.key, 'base64').toString();
        return { key, type: item.value.type, uint: item.value.uint, bytes: item.value.bytes };
      }));
      
      let revenueTokenId = null;
      for (const item of globalState) {
        const key = Buffer.from(item.key, 'base64').toString();
        console.log('Checking global state key:', key, 'type:', item.value.type, 'uint:', item.value.uint);
        if (key === 'rev_token_id') {
          // Explicitly coerce to Number to avoid BigInt issues
          revenueTokenId = Number(item.value.uint);
          console.log('Found rev_token_id:', revenueTokenId);
          break;
        }
      }
      
      // If not found with 'rev_token_id', try other possible key names
      if (!revenueTokenId) {
        for (const item of globalState) {
          const key = Buffer.from(item.key, 'base64').toString();
          // Try common variations
          if (key.includes('token') || key.includes('asset')) {
            console.log('Alternative key found:', key, 'uint:', item.value.uint);
            if (item.value.uint && Number(item.value.uint) > 0) {
              revenueTokenId = Number(item.value.uint);
              break;
            }
          }
        }
      }
      
      console.log('Final Revenue Token ID from pool:', revenueTokenId);
      
      if (!revenueTokenId || revenueTokenId === 0) {
        console.warn('WARNING: Revenue token ID is missing or zero');
      }
      
      // Update database with Number-coerced value
      await db.collection('ip_assets').updateOne(
        { id: ipAssetId },
        { 
          $set: { 
            revenueTokenAssetId: revenueTokenId ? Number(revenueTokenId) : null,
            status: 'pending_nft_mint'
          }
        }
      );
      
      // Now create the IP NFT transaction
      const nftTxn = algosdk.makeAssetCreateTxnWithSuggestedParamsFromObject({
        sender: creatorAddress,
        total: 1,  // Changed from BigInt 1n to regular number
        decimals: 0,
        defaultFrozen: false,
        manager: creatorAddress,
        reserve: creatorAddress,
        freeze: undefined,
        clawback: undefined,
        unitName: ipAsset.name.substring(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'IPNFT',
        assetName: ipAsset.name.substring(0, 32),
        assetURL: ipAsset.metadataUrl.substring(0, 96),
        assetMetadataHash: new Uint8Array(Buffer.from(ipAsset.metadataHash, 'base64').slice(0, 32)),
        suggestedParams
      });
      
      const nftTxnBase64 = Buffer.from(algosdk.encodeUnsignedTransaction(nftTxn)).toString('base64');
      
      return NextResponse.json(safeJson({
        success: true,
        step: 'mint_nft',
        revenueTokenId: Number(revenueTokenId),
        transaction: nftTxnBase64,
        message: 'Step 3/3: Sign to mint your IP NFT'
      }));
    }
    
    // ========================================
    // STEP: CONFIRM NFT MINT
    // ========================================
    if (step === 'confirm_nft') {
      const signedTxnBytes = new Uint8Array(Buffer.from(signedTxn, 'base64'));
      const { txid } = await algodClient.sendRawTransaction(signedTxnBytes).do();
      console.log('NFT mint submitted:', txid);
      
      const confirmedTxn = await waitForConfirmation(txid, 15);
      // Explicitly coerce to Number to avoid BigInt issues
      const nftAssetId = Number(confirmedTxn['asset-index']);
      
      console.log('NFT minted:', nftAssetId);
      
      // Update database with Number-coerced value
      await db.collection('ip_assets').updateOne(
        { id: ipAssetId },
        { 
          $set: { 
            nftAssetId: Number(nftAssetId),
            status: 'minted',
            mintedAt: new Date()
          }
        }
      );
      
      // Fetch updated IP
      const updatedIP = await db.collection('ip_assets').findOne({ id: ipAssetId });
      
      // Wrap response in safeJson to ensure no BigInt values
      return NextResponse.json(safeJson({
        success: true,
        step: 'complete',
        ipAsset: updatedIP,
        nftAssetId: Number(nftAssetId),
        revenueTokenId: Number(updatedIP.revenueTokenAssetId),
        revenuePoolAppId: Number(updatedIP.revenuePoolAppId),
        message: 'IP minted successfully! Pool holds all 100 revenue tokens.'
      }));
    }
    
    return NextResponse.json({ error: 'Invalid step' }, { status: 400 });
    
  } catch (error) {
    console.error('Mint V2 step error:', error);
    
    // Provide better error messages
    let userMessage = error.message || 'Failed to complete minting step';
    
    // Parse Algorand-specific errors
    if (error.message?.includes('overspend') || error.message?.includes('balance')) {
      userMessage = 'Insufficient ALGO balance in your wallet. Please add at least 1 ALGO and try again.';
    } else if (error.message?.includes('below min')) {
      userMessage = 'Your wallet balance is below the minimum required. Please add more ALGO to your wallet.';
    } else if (error.message?.includes('application-index') || error.message?.includes('pool app ID')) {
      userMessage = 'Revenue Pool deployment failed. The transaction may have been rejected by the network. Please try again.';
    } else if (error.message?.includes('timeout') || error.message?.includes('ETIMEDOUT')) {
      userMessage = 'Network timeout. The Algorand network is slow to respond. Please try again in a few moments.';
    } else if (error.message?.includes('rejected') || error.message?.includes('cancelled')) {
      userMessage = 'Transaction was cancelled or rejected. Please try again when ready.';
    }
    
    return NextResponse.json(
      { error: userMessage, originalError: error.message },
      { status: 500 }
    );
  }
}
