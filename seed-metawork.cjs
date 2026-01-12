// seed-metawork.js - Complete MetaWork Database Seed Script
require('dotenv').config({ path: '.env' });

const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');

// UPDATE THIS with your MongoDB connection string
const MONGO_URI = process.env.MONGO_URL;
const DB_NAME = 'metawork_db';

// Helper functions
const generateUserId = () => `user_${Math.random().toString(36).substring(2, 15)}_${Date.now()}`;
const generateUUID = () => 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
  const r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
  return v.toString(16);
});
const generateAlgorandAddress = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  return Array(58).fill(0).map(() => chars[Math.floor(Math.random() * chars.length)]).join('');
};
const generateHash = (prefix = 'Qm') => `${prefix}${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 10)}`;
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomDate = (start, end) => new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
const randomHex = () => randomChoice(['1a1a2e', 'e94560', '16213e', '00fff5', '0f3460', '134e4a', '10b981', '2d3561', 'f07b3f', 'ea5545', 'fdf498', '2c3e50', '8e44ad']);

// Data arrays
const firstNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Quinn', 'Sage', 'River'];
const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Martinez', 'Hernandez'];
const studioNames = ['Digital', 'Cosmic', 'Retro', 'Urban', 'Nature', 'Abstract', 'Minimal', 'Vibrant', 'Pixel', 'Vector'];
const studioSuffixes = ['Studios', 'Designs', 'Art Co', 'Creative', 'Lab', 'Works', 'House', 'Collective', 'Media', 'Arts'];
const ipCategories = ['illustration', 'photography', 'abstract', 'typography', 'pattern'];
const ipNames = ['Neon Samurai', 'Cyber Dragon', 'Digital Sunset', 'Abstract Waves', 'Geometric Dreams', 'Urban Jungle', 'Retro Vibes', 'Cosmic Journey', 'Mountain Vista', 'Ocean Blues', 'Forest Whispers', 'City Lights', 'Desert Mirage', 'Arctic Aurora', 'Tropical Paradise', 'Galaxy Spiral', 'Quantum Flux', 'Binary Code', 'Synth Wave', 'Pixel Heart'];
const ipDescriptions = ['A unique digital artwork exploring the intersection of technology and nature.', 'Original character design featuring bold colors and dynamic composition.', 'Abstract exploration of form and space in the digital realm.', 'Minimalist illustration with maximum impact and emotional resonance.', 'Vibrant artwork celebrating contemporary culture and aesthetics.', 'Detailed illustration perfect for commercial and editorial use.', 'Modern take on classic themes with a fresh perspective.', 'Eye-catching design that stands out in any application.'];
const productTitles = ['Unisex Premium T-Shirt', 'Eco-Friendly Hoodie', 'Classic Crew Neck', 'Performance Tank Top', 'Vintage Wash Tee', 'Oversized Streetwear Shirt', 'Slim Fit Polo', 'Athletic Performance Shirt', 'Cropped Fashion Tee', 'Long Sleeve Comfort Shirt', 'Graphic Design Hoodie', 'Minimalist Tee', 'Bold Statement Shirt', 'Artistic Expression Top', 'Limited Edition Print Tee'];
const productDescriptions = ['Premium quality cotton blend for ultimate comfort and durability.', 'Eco-conscious design meets contemporary style.', 'Classic fit that never goes out of fashion.', 'Performance fabric perfect for active lifestyles.', 'Vintage-inspired design with modern sensibilities.', 'Statement piece that elevates any wardrobe.', 'Timeless design with attention to detail.', 'Limited edition artwork on premium apparel.'];
const catalogProducts = [{id: 679, name: 'Unisex Performance Crew Neck T-Shirt | A4 N3142'}, {id: 71, name: 'Bella + Canvas Unisex Jersey Short Sleeve Tee'}, {id: 146, name: 'Unisex Heavy Cotton Tee | Gildan 5000'}, {id: 380, name: 'Unisex Premium Hoodie | Bella + Canvas 3719'}, {id: 398, name: 'Unisex Organic Cotton T-Shirt | Stanley/Stella'}];
const categories = ['apparel', 'artwork', 'accessories', 'home-decor', 'stationery'];
const tags = ['cyberpunk', 'retro', 'minimal', 'abstract', 'nature', 'urban', 'vintage', 'modern', 'bold', 'subtle'];

const generateBio = (type) => {
  const bios = {
    'ip-only': ['Original IP creator specializing in unique characters and worlds.', 'Building iconic IP for the next generation of digital art.', 'Creator of memorable characters and visual stories.'],
    'products-only': ['Print-on-demand specialist creating wearable art.', 'Curating premium designs for apparel and lifestyle products.', 'Turning artistic visions into everyday products.'],
    'both': ['Full-stack creator: from IP development to product design.', 'Creating original IP and bringing it to life on premium products.', 'Artist and entrepreneur building a comprehensive creative brand.']
  };
  return randomChoice(bios[type]);
};

const createUser = (type, hashedPassword) => {
  const firstName = randomChoice(firstNames);
  const lastName = randomChoice(lastNames);
  const studioName = `${randomChoice(studioNames)} ${randomChoice(studioSuffixes)}`;
  const useStudio = Math.random() > 0.5;
  const name = useStudio ? studioName : `${firstName} ${lastName}`;
  const username = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  const email = useStudio ? `${username.replace(/-/g, '')}@metawork.app` : `${firstName.toLowerCase()}.${lastName.toLowerCase()}@metawork.app`;
  
  return {
    id: generateUserId(),
    name,
    email,
    username,
    bio: generateBio(type),
    avatar: `https://placehold.co/400x400/${randomHex()}/${randomHex()}?text=${encodeURIComponent(name.split(' ').map(w => w[0]).join(''))}`,
    banner: `https://placehold.co/1200x300/${randomHex()}/${randomHex()}?text=${encodeURIComponent(name)}`,
    aisleSettings: {
      theme: randomChoice(['dark', 'light', 'retro']),
      layout: randomChoice(['grid', 'masonry']),
      itemsPerPage: randomChoice([8, 12, 16, 20]),
      sortBy: randomChoice(['recent', 'popular', 'name']),
      showPricing: Math.random() > 0.3,
      enableWatermark: Math.random() > 0.5,
      customCSS: '',
      socialLinks: { twitter: `https://twitter.com/${username}`, instagram: `https://instagram.com/${username}` }
    },
    password: hashedPassword,
    authMethod: 'email',
    membershipTier: randomChoice(['free', 'free', 'pro']),
    role: 'creator',
    createdAt: randomDate(new Date('2025-06-01'), new Date('2025-12-01')),
    updatedAt: new Date(),
    _type: type
  };
};

async function seedDatabase() {
  const client = new MongoClient(MONGO_URI);
  
  try {
    await client.connect();
    console.log('\n✅ Connected to MongoDB Atlas');
    console.log(`📦 Database: ${DB_NAME}\n`);
    
    const db = client.db(DB_NAME);
    
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      db.collection('users').deleteMany({}),
      db.collection('products').deleteMany({}),
      db.collection('ip_assets').deleteMany({}),
      db.collection('revenue_pools').deleteMany({}),
      db.collection('collections').deleteMany({}),
      db.collection('auth_nonces').deleteMany({})
    ]);
    console.log('✅ Cleared all collections\n');
    
    console.log('🔐 Hashing passwords...');
    const hashedPassword = await bcrypt.hash('Password123!', 10);
    console.log('✅ Password hashed\n');
    
    // CREATE 10 USERS
    console.log('👥 Creating 10 users...');
    const users = [];
    for (let i = 0; i < 3; i++) users.push(createUser('ip-only', hashedPassword));
    for (let i = 0; i < 5; i++) users.push(createUser('products-only', hashedPassword));
    for (let i = 0; i < 2; i++) users.push(createUser('both', hashedPassword));
    
    await db.collection('users').insertMany(users);
    console.log(`✅ Inserted ${users.length} users (3 IP-only, 5 products-only, 2 both)\n`);
    
    // CREATE IP ASSETS
    console.log('🎨 Creating IP assets...');
    const ipAssets = [];
    const revenuePoolsData = [];
    const ipUsers = users.filter(u => u._type === 'ip-only' || u._type === 'both');
    
    for (const user of ipUsers) {
      const numAssets = randomInt(3, 5);
      for (let i = 0; i < numAssets; i++) {
        const ipId = `ip_${generateUUID()}`;
        const walletAddress = generateAlgorandAddress();
        const appId = randomInt(95000000, 99999999);
        const nftAssetId = randomInt(750000000, 759999999);
        const tokenAssetId = randomInt(750000000, 759999999);
        
        const ipAsset = {
          id: ipId,
          name: `${randomChoice(ipNames)} #${randomInt(1, 999)}`,
          description: randomChoice(ipDescriptions),
          category: randomChoice(ipCategories),
          imageUrl: `https://gateway.pinata.cloud/ipfs/${generateHash()}/image.png`,
          metadataUrl: `https://gateway.pinata.cloud/ipfs/${generateHash()}/metadata.json`,
          metadataHash: generateHash(),
          ownerId: user.id,
          ownerWallet: walletAddress,
          stakeholders: [{ userId: user.id, percentage: 100, role: 'creator' }],
          status: randomChoice(['active', 'active', 'active', 'pending']),
          createdAt: randomDate(user.createdAt, new Date()),
          nftAssetId,
          revenuePoolAddress: walletAddress,
          revenuePoolAppId: appId,
          revenueTokenAssetId: tokenAssetId
        };
        ipAssets.push(ipAsset);
        
        const totalDeposited = randomInt(50, 500);
        const totalClaimed = randomInt(10, Math.max(10, totalDeposited - 10));
        const accumulated = totalDeposited - totalClaimed;
        revenuePoolsData.push({
          id: `pool_${generateUUID()}`,
          ipAssetId: ipId,
          appId,
          ownerWallet: walletAddress,
          totalDeposited,
          totalClaimed,
          accumulatedRevenue: accumulated,
          claimableAmount: Math.floor(accumulated * 0.95),
          lastClaimDate: randomDate(ipAsset.createdAt, new Date()),
          createdAt: ipAsset.createdAt,
          updatedAt: new Date()
        });
      }
    }
    
    if (ipAssets.length > 0) {
      await db.collection('ip_assets').insertMany(ipAssets);
      await db.collection('revenue_pools').insertMany(revenuePoolsData);
      console.log(`✅ Inserted ${ipAssets.length} IP assets and ${revenuePoolsData.length} revenue pools\n`);
    }
    
    // CREATE PRODUCTS
    console.log('🛍️  Creating products...');
    const products = [];
    const productUsers = users.filter(u => u._type === 'products-only' || u._type === 'both');
    
    for (const user of productUsers) {
      const numProducts = randomInt(3, 6);
      const userIpAssets = ipAssets.filter(ip => ip.ownerId === user.id);
      
      for (let i = 0; i < numProducts; i++) {
        const catalogProduct = randomChoice(catalogProducts);
        const basePrice = randomInt(20, 50);
        const baseCost = randomInt(8, 18);
        const markup = randomInt(0, 5);
        const totalCost = baseCost + markup;
        const useIpAsset = userIpAssets.length > 0 && Math.random() > 0.3;
        const linkedIpAsset = useIpAsset ? randomChoice(userIpAssets) : null;
        const linkedRevenuePool = linkedIpAsset ? revenuePoolsData.find(rp => rp.ipAssetId === linkedIpAsset.id) : null;
        
        const product = {
          id: `prod_${generateUUID()}`,
          userId: user.id,
          externalProductId: generateUUID(),
          printfulTemplateId: null,
          catalogProductId: catalogProduct.id,
          catalogProductName: catalogProduct.name,
          catalogVariantIds: [],
          designs: [],
          title: randomChoice(productTitles),
          description: randomChoice(productDescriptions),
          price: basePrice,
          categories: [randomChoice(categories)],
          tags: Array.from({length: randomInt(2, 4)}, () => randomChoice(tags)),
          ipUsages: linkedIpAsset ? [{ ipAssetId: linkedIpAsset.id, percentage: 100 }] : [],
          baseProductCost: baseCost,
          adminMarkup: markup,
          totalProductionCost: totalCost,
          verificationStatus: randomChoice
          (['verified', 'unverified', 'unverified']),
          minted: false,
          showroomListed: Math.random() > 0.7,
          isPublic: Math.random() > 0.5,
          status: randomChoice(['draft', 'active', 'active', 'active']),
          collections: [],
          ipAssetId: linkedIpAsset ? linkedIpAsset.id : null,
          revenuePoolId: linkedRevenuePool ? linkedRevenuePool.id : null,
          createdAt: randomDate(user.createdAt, new Date()),
          updatedAt: new Date()
        };
        products.push(product);
      }
    }
    
    if (products.length > 0) {
      await db.collection('products').insertMany(products);
      console.log(`✅ Inserted ${products.length} products\n`);
    }
    
    // CREATE PLATFORM SETTINGS
    console.log('⚙️  Creating platform settings...');
    await db.collection('platform_settings').insertOne({
      key: 'platform_wallet',
      createdAt: new Date('2025-01-01'),
      updatedAt: new Date()
    });
    console.log('✅ Inserted platform settings\n');
    
    // SUMMARY
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎉 SEEDING COMPLETE!\n');
    console.log('📊 Summary:');
    console.log(`   • ${users.length} users created`);
    console.log(`     - ${users.filter(u => u._type === 'ip-only').length} IP-only users`);
    console.log(`     - ${users.filter(u => u._type === 'products-only').length} products-only users`);
    console.log(`     - ${users.filter(u => u._type === 'both').length} users with both`);
    console.log(`   • ${ipAssets.length} IP assets created`);
    console.log(`   • ${revenuePoolsData.length} revenue pools created`);
    console.log(`   • ${products.length} products created`);
    console.log(`   • 1 platform settings document created\n`);
    console.log('🔑 Login credentials for all users:');
    console.log('   Email: any user email from database');
    console.log('   Password: Password123!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n✅ Database connection closed');
  }
}
// Run the seed function
seedDatabase();