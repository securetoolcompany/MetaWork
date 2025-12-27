import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { verifyToken } from '@/lib/auth';
import { uploadFileToPinata, uploadJsonToPinata, createARC3Metadata } from '@/lib/pinata';
import { createIPMintingTransactionGroup } from '@/lib/algorand-tokens';
import crypto from 'crypto';

// Get all IP assets for the current user
export async function GET(request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('auth_token')?.value;
    const token = authHeader?.substring(7) || cookieToken;
    
    console.log('GET /api/ip - Auth debug:', {
      hasAuthHeader: !!authHeader,
      hasCookieToken: !!cookieToken,
      tokenLength: token?.length || 0
    });
    
    if (!token) {
      return NextResponse.json({ error: 'Authorization required' }, { status: 401 });
    }
    
    const decoded = verifyToken(token);
    console.log('Token decoded:', decoded ? { userId: decoded.userId } : 'null');
    
    if (!decoded?.userId) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    const { db } = await connectToDatabase();
    
    // Get user's IP assets
    const ipAssets = await db.collection('ip_assets')
      .find({ ownerId: decoded.userId })
      .sort({ createdAt: -1 })
      .toArray();
    
    return NextResponse.json({ ipAssets });
  } catch (error) {
    console.error('Get IP assets error:', error);
    return NextResponse.json({ error: 'Failed to fetch IP assets' }, { status: 500 });
  }
}

// Create a new IP asset and prepare minting transactions
export async function POST(request) {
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
    
    const { db } = await connectToDatabase();
    const user = await db.collection('users').findOne({ id: decoded.userId });
    
    // Wallet is REQUIRED for minting
    if (!user?.walletAddress) {
      return NextResponse.json(
        { error: 'Please connect your wallet first to mint IP' },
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
    
    if (!name || !description || !imageFile) {
      return NextResponse.json(
        { error: 'Name, description, and image are required' },
        { status: 400 }
      );
    }
    
    console.log('Creating IP:', { name, category, licensable, isPublic, wallet: user.walletAddress });
    
    // Upload image to IPFS
    const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
    const imageResult = await uploadFileToPinata(
      imageBuffer,
      `${name.replace(/\s+/g, '_')}_image.png`,
      { name: `${name} Image` }
    );
    
    console.log('Image uploaded to IPFS:', imageResult.ipfsUrl);
    
    // Create ARC-3 metadata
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
    
    // Upload metadata to IPFS
    const metadataResult = await uploadJsonToPinata(
      metadata,
      `${name.replace(/\s+/g, '_')}_metadata.json`
    );
    
    console.log('Metadata uploaded to IPFS:', metadataResult.ipfsUrl);
    
    // Create metadata hash for on-chain reference
    const metadataHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(metadata))
      .digest('base64');
    
    // Generate unique IP asset ID
    const ipAssetId = `ip_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    // Create the atomic transaction group (NFT + Revenue Tokens)
    const unitName = name.substring(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const { txnBytesBase64, nftTxnIndex, revTokenTxnIndex } = await createIPMintingTransactionGroup(
      user.walletAddress,
      {
        name,
        unitName: unitName || 'IPNFT',
        metadataUrl: metadataResult.ipfsUrl,
        metadataHash,
        ipAssetId
      }
    );
    
    console.log('Created minting transaction group with', txnBytesBase64.length, 'transactions');
    
    // Create IP asset record (unminted status - pending blockchain confirmation)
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
      // Blockchain data (set after minting)
      nftAssetId: null,
      revenueTokenAssetId: null,
      status: 'unminted', // unminted (public only), minted (licensable)
      // Revenue token distribution
      revenueTokens: {
        total: 100,
        creatorAllocation: 80,
        platformAllocation: 20,
        creatorClaimed: false,
        platformClaimed: false
      },
      createdAt: new Date(),
      updatedAt: new Date(),
      usageCount: 0,
      totalRevenue: 0
    };
    
    await db.collection('ip_assets').insertOne(ipAsset);
    
    return NextResponse.json({
      success: true,
      ipAsset,
      minting: {
        transactions: txnBytesBase64,
        nftTxnIndex,
        revTokenTxnIndex,
        message: 'Sign these transactions in Pera Wallet to mint your IP NFT and Revenue Tokens'
      }
    });
  } catch (error) {
    console.error('Create IP error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create IP' },
      { status: 500 }
    );
  }
}
