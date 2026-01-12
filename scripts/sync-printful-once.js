import { MongoClient } from 'mongodb';

// ============================================
// HARDCODED CONFIGURATION (Edit these values)
// ============================================
const PRINTFUL_API_KEY = 'yrhwYB9qs52Z1DKf4LiEn3hJXpS7iWAL05l4bGJg';
const MONGODB_URI = 'mongodb+srv://metawork_db_user:TestPass123@metaworkcluster.mvwr5sw.mongodb.net/metawork_db?retryWrites=true&w=majority';
const DATABASE_NAME = 'metawork_db'; // Your database name
const COLLECTION_NAME = 'blank_products';

// ============================================
// Script Configuration
// ============================================
const PRINTFUL_API_BASE = 'https://api.printful.com';
const RATE_LIMIT_DELAY = 500; // 500ms between requests

/**
 * Fetch data from Printful API
 */
async function fetchPrintfulAPI(endpoint) {
  const response = await fetch(`${PRINTFUL_API_BASE}${endpoint}`, {
    headers: {
      'Authorization': `Bearer ${PRINTFUL_API_KEY}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Printful API Error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.result;
}

/**
 * Fetch all products from Printful catalog
 */
async function fetchAllPrintfulProducts() {
  console.log('📦 Fetching all products from Printful...');
  
  try {
    const products = await fetchPrintfulAPI('/products');
    console.log(`✅ Found ${products.length} products\n`);
    return products;
  } catch (error) {
    console.error('❌ Error fetching products:', error);
    throw error;
  }
}

const products = await fetchAllPrintfulProducts();
console.log('Got products count:', products?.length);


/**
 * Fetch detailed product information including variants
 */
async function fetchProductDetails(productId) {
  try {
    const product = await fetchPrintfulAPI(`/products/${productId}`);
    return product;
  } catch (error) {
    console.error(`❌ Error fetching product ${productId}:`, error.message);
    return null;
  }
}

/**
 * IMPROVED: Get categories based on BOTH type and title
 */
function getCategoriesForProduct(product) {
  const categories = [];
  const searchStr = `${product.type} ${product.title}`.toLowerCase();
  
  if (searchStr.includes('shirt') || searchStr.includes('hoodie') || 
      searchStr.includes('sweatshirt') || searchStr.includes('tank')) {
    categories.push('apparel', 'clothing');
  }
  
  if (searchStr.includes('hat') || searchStr.includes('cap') || 
      searchStr.includes('beanie')) {
    categories.push('accessories', 'hats');
  }
  
  if (searchStr.includes('mug') || searchStr.includes('poster') || 
      searchStr.includes('canvas') || searchStr.includes('pillow')) {
    categories.push('home-living');
  }
  
  if (searchStr.includes('case') || searchStr.includes('phone')) {
    categories.push('accessories', 'phone-cases');
  }
  
  return categories;
}

/**
 * FORCED REPAIR: Get primary category using Title-first logic
 */
function getPrimaryCategory(product) {
  // We check the Title first because technical types (like DTFILM) are too vague
  const title = (product.title || '').toLowerCase();
  
  if (title.includes('shirt') || title.includes('hoodie') || title.includes('tank') || title.includes('pullover')) {
    return 'apparel';
  }
  if (title.includes('mug') || title.includes('poster') || title.includes('canvas') || title.includes('wall art')) {
    return 'home-living';
  }
  if (title.includes('hat') || title.includes('beanie') || title.includes('cap')) {
    return 'accessories';
  }
  if (title.includes('case') || title.includes('phone')) {
    return 'phone-cases';
  }
  
  return 'other';
}

/**
 * Transform Printful product data to our schema
 */
function transformProductData(printfulProduct, detailedProduct) {
  const now = new Date();
  
  // --- 1. DE-DUPE VARIANTS & CAPTURE REGIONS ---
  const uniqueVariantsMap = new Map();
  const productionCountries = new Set();
  const shippingRegions = new Set();

  (detailedProduct?.variants || []).forEach(v => {
    // Unique key to prevent duplicates in the UI
    const key = `${v.size}-${v.color}`.toLowerCase();
    
    // Capture global availability data for the product card
    if (v.availability) {
      v.availability.forEach(loc => {
        if (loc.region) shippingRegions.add(loc.region);
      });
    }

    if (!uniqueVariantsMap.has(key)) {
      uniqueVariantsMap.set(key, {
        variantId: v.id,
        sku: v.sku || '',
        size: v.size || '',
        color: v.color || '',
        colorCode: v.color_code || '',
        price: parseFloat(v.price || 0),
        inStock: v.in_stock !== false,
        // Keep the specific availability for per-variant checks if needed
        regions: v.availability ? v.availability.map(a => a.region) : []
      });
    }
  });

  // Capture origin countries if available in the description or metadata
  if (detailedProduct?.product?.origin_country) {
    productionCountries.add(detailedProduct.product.origin_country);
  }

  const uniqueVariants = Array.from(uniqueVariantsMap.values());

  // --- 2. FIX DESCRIPTION FORMATTING ---
  const rawDescription = detailedProduct?.product?.description || printfulProduct.description || '';
  const formattedDescription = rawDescription
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0)
    .join('\n• '); // Forces clear bullet points on new lines

  return {
    catalogProductId: printfulProduct.id,
    catalogProductName: printfulProduct.title,
    printfulId: printfulProduct.id,
    
    // --- 3. MISSING INFO (Colors & Techniques) ---
    preferredTechnique: detailedProduct?.product?.techniques?.[0]?.display_name || 'Standard',
    availableColors: [...new Set(uniqueVariants.map(v => v.color).filter(Boolean))],
    availableSizes: [...new Set(uniqueVariants.map(v => v.size).filter(Boolean))],
    
    // --- GLOBAL SHIPPING INFO ---
    producedIn: [...productionCountries].join(', ') || 'Multiple Locations',
    shipsTo: [...shippingRegions].join(', ') || 'Global',
    
    description: '• ' + formattedDescription,
    variants: uniqueVariants,
    
    basePrice: uniqueVariants[0]?.price || 0,
    isActive: true,
    lastSyncedAt: now,
    updatedAt: now,
  };
}

/**
 * Sleep utility for rate limiting
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Connect to MongoDB
 */
async function connectToMongoDB() {
  console.log('🔌 Connecting to MongoDB...');
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  console.log('✅ Connected to MongoDB\n');
  return client;
}

/**
 * Create indexes
 */
async function createIndexes(collection) {
  console.log('\n🔍 Creating indexes...');
  
  await collection.createIndex({ catalogProductId: 1 }, { unique: true });
  await collection.createIndex({ category: 1 });
  await collection.createIndex({ printfulCategories: 1 });
  await collection.createIndex({ isActive: 1, isAvailable: 1 });
  await collection.createIndex({ cacheExpiry: 1 });
  await collection.createIndex({ lastSyncedAt: -1 });
  await collection.createIndex({ 
    catalogProductName: 'text', 
    description: 'text' 
  });
  
  console.log('✅ Indexes created');
}

/**
 * Main sync function
 */
async function syncPrintfulCatalog() {
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║   🚀 Printful Catalog Sync - One-Time Run    ║');
  console.log('╚════════════════════════════════════════════════╝\n');
  
  const startTime = Date.now();
  let client;
  
  try {
    // 1. Validate configuration
    if (!PRINTFUL_API_KEY || PRINTFUL_API_KEY === 'YOUR_PRINTFUL_API_KEY_HERE') {
      throw new Error('❌ Please set your PRINTFUL_API_KEY in the script');
    }
    
    if (!MONGODB_URI || MONGODB_URI === 'YOUR_MONGODB_CONNECTION_STRING_HERE') {
      throw new Error('❌ Please set your MONGODB_URI in the script');
    }
    
    // 2. Connect to MongoDB
    client = await connectToMongoDB();
    const db = client.db(DATABASE_NAME);
    const collection = db.collection(COLLECTION_NAME);
    
    // 3. Fetch all products from Printful
    const products = await fetchAllPrintfulProducts();
    
    if (!products || products.length === 0) {
      console.log('⚠️  No products found');
      return;
    }
    
    // 4. Sync products to database
    console.log(`💾 Syncing ${products.length} products to database...`);
    console.log(`   (This will take approximately ${Math.ceil(products.length * RATE_LIMIT_DELAY / 1000 / 60)} minutes)\n`);
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      const progress = `[${i + 1}/${products.length}]`;
      
      try {
        // Fetch detailed product info
        process.stdout.write(`   ${progress} Fetching: ${product.title}...`);
        const detailedProduct = await fetchProductDetails(product.id);
        
        if (!detailedProduct) {
          console.log(' ⚠️  Skipped (no details)');
          errorCount++;
          continue;
        }
        
        // Transform and save to database
        const transformedProduct = transformProductData(product, detailedProduct);
        
        await collection.updateOne(
          { catalogProductId: product.id },
          { $set: transformedProduct },
          { upsert: true }
        );
        
        console.log(' ✅');
        successCount++;
        
        // Rate limiting
        await sleep(RATE_LIMIT_DELAY);
        
      } catch (error) {
        console.log(` ❌ Error: ${error.message}`);
        errorCount++;
      }
    }
    
    // 5. Create indexes
    await createIndexes(collection);
    
    // 6. Summary
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log('\n╔════════════════════════════════════════════════╗');
    console.log('║              📊 Sync Summary                  ║');
    console.log('╠════════════════════════════════════════════════╣');
    console.log(`║  ✅ Success:      ${successCount.toString().padEnd(28)}║`);
    console.log(`║  ❌ Errors:       ${errorCount.toString().padEnd(28)}║`);
    console.log(`║  📦 Total:        ${products.length.toString().padEnd(28)}║`);
    console.log(`║  ⏱️  Duration:     ${duration}s${' '.repeat(28 - duration.length - 1)}║`);
    console.log('╚════════════════════════════════════════════════╝\n');
    
    console.log('✨ Sync completed successfully!\n');
    console.log('📍 Next steps:');
    console.log('   1. Check MongoDB Atlas to verify data');
    console.log('   2. Update your Product Creator to use product_templates');
    console.log('   3. Set up featured products system\n');
    
  } catch (error) {
    console.error('\n❌ Fatal error during sync:', error);
    process.exit(1);
  } finally {
    if (client) {
      await client.close();
      console.log('🔌 MongoDB connection closed');
    }
  }
}

// Run the sync
syncPrintfulCatalog()
  .then(() => {
    console.log('✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Script failed:', error);
    process.exit(1);
  });
