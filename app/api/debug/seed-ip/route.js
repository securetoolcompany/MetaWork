/**
 * Seed Script: Mock IP Assets for Testing
 * * Run with: node scripts/seed-mock-ip.js
 * * Creates mock IP assets with:
 * - Status: minted (active)
 * - Visibility: isPublic: true
 * - Licensing fees: $1-$5
 * - Associated revenue pools with claimable amounts
 * - High-quality Unsplash images
 */

import { MongoClient } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';

const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'metawork_db';

// Mock IP Assets with licensing fees and revenue
const mockIPAssets = [
  {
    id: uuidv4(),
    name: 'Cosmic Dragon Logo',
    description: 'Fierce dragon logo with cosmic galaxy theme - perfect for gaming brands',
    // Galaxy/Nebula art
    imageUrl: 'https://images.unsplash.com/photo-1614726365723-49cfa326d9eb?auto=format&fit=crop&w=600&q=80',
    category: 'logo',
    tags: ['dragon', 'gaming', 'cosmic', 'esports', 'fierce'],
    licensingFee: 2.50,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 45,
    totalRevenue: 112.50,
    createdAt: new Date('2024-11-15')
  },
  {
    id: uuidv4(),
    name: 'Neon Wave Pattern',
    description: 'Retro 80s inspired neon wave pattern for apparel and accessories',
    // Neon abstract
    imageUrl: 'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&w=600&q=80',
    category: 'pattern',
    tags: ['neon', 'retro', '80s', 'synthwave', 'pattern'],
    licensingFee: 1.75,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 78,
    totalRevenue: 136.50,
    createdAt: new Date('2024-10-20')
  },
  {
    id: uuidv4(),
    name: 'Zen Mountain Landscape',
    description: 'Minimalist mountain silhouette with zen aesthetic',
    // Misty mountains
    imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=600&q=80',
    category: 'artwork',
    tags: ['mountain', 'nature', 'zen', 'minimalist', 'outdoor'],
    licensingFee: 3.00,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 32,
    totalRevenue: 96.00,
    createdAt: new Date('2024-12-01')
  },
  {
    id: uuidv4(),
    name: 'Geometric Fox',
    description: 'Low-poly geometric fox illustration - trendy and modern',
    // Fox in wild
    imageUrl: 'https://images.unsplash.com/photo-1470093851219-69951fcbb533?auto=format&fit=crop&w=600&q=80',
    category: 'illustration',
    tags: ['fox', 'geometric', 'lowpoly', 'modern', 'animal'],
    licensingFee: 2.25,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 56,
    totalRevenue: 126.00,
    createdAt: new Date('2024-09-10')
  },
  {
    id: uuidv4(),
    name: 'Cyber Skull',
    description: 'Cyberpunk styled skull with neon accents and circuit patterns',
    // Cyberpunk/Neon vibes
    imageUrl: 'https://images.unsplash.com/photo-1535378437327-18b6e6e22cb0?auto=format&fit=crop&w=600&q=80',
    category: 'artwork',
    tags: ['skull', 'cyberpunk', 'neon', 'gothic', 'tech'],
    licensingFee: 4.50,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 23,
    totalRevenue: 103.50,
    createdAt: new Date('2024-11-01')
  },
  {
    id: uuidv4(),
    name: 'Tropical Leaves',
    description: 'Vibrant tropical leaf pattern for summer collections',
    // Tropical leaves texture
    imageUrl: 'https://images.unsplash.com/photo-1497250681960-ef048c0ab947?auto=format&fit=crop&w=600&q=80',
    category: 'pattern',
    tags: ['tropical', 'leaves', 'nature', 'summer', 'botanical'],
    licensingFee: 1.50,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 89,
    totalRevenue: 133.50,
    createdAt: new Date('2024-08-15')
  },
  {
    id: uuidv4(),
    name: 'Street Art Splash',
    description: 'Urban graffiti style splash art with bold colors',
    // Abstract street art
    imageUrl: 'https://images.unsplash.com/photo-1499781350541-7783f6c6a0c8?auto=format&fit=crop&w=600&q=80',
    category: 'artwork',
    tags: ['graffiti', 'urban', 'street', 'splash', 'bold'],
    licensingFee: 3.75,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 41,
    totalRevenue: 153.75,
    createdAt: new Date('2024-10-05')
  },
  {
    id: uuidv4(),
    name: 'Vintage Badge Collection',
    description: 'Classic vintage badge designs with retro typography',
    // Retro sign/typography
    imageUrl: 'https://images.unsplash.com/photo-1528155124528-06c125d81e89?auto=format&fit=crop&w=600&q=80',
    category: 'logo',
    tags: ['vintage', 'badge', 'retro', 'classic', 'typography'],
    licensingFee: 2.00,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 67,
    totalRevenue: 134.00,
    createdAt: new Date('2024-07-20')
  },
  {
    id: uuidv4(),
    name: 'Space Explorer',
    description: 'Astronaut illustration with cosmic background elements',
    // Astronaut
    imageUrl: 'https://images.unsplash.com/photo-1454789548728-85d2696cf42e?auto=format&fit=crop&w=600&q=80',
    category: 'illustration',
    tags: ['space', 'astronaut', 'cosmic', 'sci-fi', 'exploration'],
    licensingFee: 5.00,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 19,
    totalRevenue: 95.00,
    createdAt: new Date('2024-12-10')
  },
  {
    id: uuidv4(),
    name: 'Mandala Dreams',
    description: 'Intricate mandala design with spiritual aesthetics',
    // Mandala/Pattern
    imageUrl: 'https://images.unsplash.com/photo-1598449356475-b9f71db7d847?auto=format&fit=crop&w=600&q=80',
    category: 'pattern',
    tags: ['mandala', 'spiritual', 'intricate', 'zen', 'meditation'],
    licensingFee: 2.75,
    status: 'minted',
    isPublic: true,
    minted: true,
    usageCount: 34,
    totalRevenue: 93.50,
    createdAt: new Date('2024-09-25')
  }
];

async function seedMockIP() {
  let client;
  
  try {
    console.log('Connecting to MongoDB...');
    client = new MongoClient(MONGO_URL);
    await client.connect();
    
    const db = client.db(DB_NAME);
    
    // Clear existing mock IP (optional - comment out to append)
    console.log('Clearing existing mock IP assets...');
    await db.collection('ip_assets').deleteMany({ minted: true, isPublic: true });
    
    // Insert mock IP assets
    console.log('Inserting mock IP assets...');
    const ipResult = await db.collection('ip_assets').insertMany(
      mockIPAssets.map(ip => ({
        ...ip,
        // Add wallet address for a demo owner
        ownerWallet: 'DEMO_WALLET_ADDRESS_FOR_MOCK_IP',
        userId: 'mock-user-001',
        ipAssetId: ip.id,
        assetId: Math.floor(Math.random() * 900000000) + 100000000, // Mock Algorand asset ID
        revenuePoolAppId: Math.floor(Math.random() * 900000000) + 100000000,
        updatedAt: new Date()
      }))
    );
    console.log(`Inserted ${ipResult.insertedCount} IP assets`);
    
    // Create revenue pool records for each IP
    console.log('Creating revenue pool records...');
    const revenuePools = mockIPAssets.map(ip => ({
      id: uuidv4(),
      ipAssetId: ip.id,
      appId: Math.floor(Math.random() * 900000000) + 100000000,
      ownerWallet: 'DEMO_WALLET_ADDRESS_FOR_MOCK_IP',
      totalDeposited: ip.totalRevenue,
      totalClaimed: ip.totalRevenue * 0.6, // 60% claimed
      accumulatedRevenue: ip.totalRevenue,
      claimableAmount: ip.totalRevenue * 0.4, // 40% still claimable
      lastClaimDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
      createdAt: ip.createdAt,
      updatedAt: new Date()
    }));
    
    await db.collection('revenue_pools').deleteMany({ ownerWallet: 'DEMO_WALLET_ADDRESS_FOR_MOCK_IP' });
    const poolResult = await db.collection('revenue_pools').insertMany(revenuePools);
    console.log(`Inserted ${poolResult.insertedCount} revenue pools`);
    
    // Summary
    console.log('\n=== Seed Complete ===');
    console.log(`Total IP Assets: ${mockIPAssets.length}`);
    console.log('Licensing Fees Range: $1.50 - $5.00');
    console.log('All IP assets are PUBLIC and MINTED');
    console.log('\nIP Asset Summary:');
    mockIPAssets.forEach(ip => {
      console.log(`  - ${ip.name}: $${ip.licensingFee.toFixed(2)} fee, ${ip.usageCount} uses, $${ip.totalRevenue.toFixed(2)} revenue`);
    });
    
    const totalClaimable = revenuePools.reduce((sum, p) => sum + p.claimableAmount, 0);
    console.log(`\nTotal Claimable Revenue: $${totalClaimable.toFixed(2)}`);
    
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('\nDatabase connection closed.');
    }
  }
}

// Run the seed
seedMockIP();
